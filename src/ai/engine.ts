import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { detectLanguage } from '../utils/language.js';
import { buildSystemPrompt } from './system-prompt.js';
import { AI_TOOLS } from './tools.js';
import { buildMessageHistory, buildConversationContext } from './context.js';
import { getOrCreateConversation } from '../db/repositories/conversations.js';
import type { ConversationRow } from '../db/repositories/conversations.js';
import { saveMessage } from '../db/repositories/messages.js';
import { cancelPendingFollowUps } from '../db/repositories/follow-ups.js';
import { sendTextReply } from '../channels/sender.js';
import { executeToolCall } from '../actions/index.js';
import type { IncomingMessage } from '../channels/types.js';

const anthropic = new Anthropic({ apiKey: env.anthropicApiKey });
const systemPrompt = buildSystemPrompt();

/**
 * Main entry point for handling incoming messages.
 * Called by the webhook handler for each new message.
 */
export async function handleIncomingMessage(incoming: IncomingMessage): Promise<void> {
  const startTime = Date.now();

  try {
    // 1. Get or create conversation
    const conversation = await getOrCreateConversation(
      incoming.channel,
      incoming.senderId,
      {
        language: incoming.text ? detectLanguage(incoming.text) : 'es',
        customerName: incoming.senderName,
        customerPhone: incoming.senderPhone,
      }
    );

    logger.info({
      conversationId: conversation.id,
      channel: incoming.channel,
      senderId: incoming.senderId,
    }, 'Processing message');

    // 2. Cancel any pending follow-ups (customer responded)
    await cancelPendingFollowUps(conversation.id);

    // 3. Save the incoming message
    const userContent = incoming.text || '[Image received]';
    await saveMessage(conversation.id, 'user', userContent, {
      mediaUrl: incoming.mediaUrl,
      mediaType: incoming.mediaType,
    });

    // 4. Build conversation history for Claude
    const messageHistory = await buildMessageHistory(conversation);
    const conversationContext = buildConversationContext(conversation);

    // 5. Call Claude API
    const response = await callClaude(
      conversationContext,
      messageHistory,
      incoming
    );

    // 6. Process Claude's response (text + tool calls)
    await processResponse(response, conversation, incoming, messageHistory);

    const duration = Date.now() - startTime;
    logger.info({ conversationId: conversation.id, duration }, 'Message processed');

  } catch (error) {
    logger.error({ err: error, channel: incoming.channel, senderId: incoming.senderId }, 'Failed to handle message');

    // Send a fallback message to the customer
    try {
      const lang = incoming.text ? detectLanguage(incoming.text) : 'es';
      const fallback = lang === 'es'
        ? 'Disculpa, estoy teniendo problemas técnicos. Por favor llama al 787-702-6289 para asistencia inmediata.'
        : 'Sorry, I\'m experiencing technical issues. Please call 787-702-6289 for immediate assistance.';
      await sendTextReply(incoming.channel, incoming.senderId, fallback);
    } catch {
      // If even the fallback fails, log and move on
      logger.error('Failed to send fallback message');
    }
  }
}

async function callClaude(
  conversationContext: string,
  messageHistory: Anthropic.MessageParam[],
  incoming: IncomingMessage
): Promise<Anthropic.Message> {
  const fullSystemPrompt = `${systemPrompt}\n\n${conversationContext}`;

  // If there's no message history yet, create initial user message
  const messages: Anthropic.MessageParam[] = messageHistory.length > 0
    ? messageHistory
    : [{ role: 'user' as const, content: incoming.text || '[Image received]' }];

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: fullSystemPrompt,
    tools: AI_TOOLS,
    messages,
  });

  return response;
}

async function processResponse(
  response: Anthropic.Message,
  conversation: ConversationRow,
  incoming: IncomingMessage,
  messageHistory: Anthropic.MessageParam[]
): Promise<void> {
  let textResponse = '';
  const toolResults: Array<{ toolUseId: string; result: string }> = [];

  for (const block of response.content) {
    if (block.type === 'text') {
      textResponse += block.text;
    }

    if (block.type === 'tool_use') {
      logger.info({ tool: block.name, input: block.input }, 'AI tool call');

      try {
        const result = await executeToolCall(
          block.name,
          block.input as Record<string, unknown>,
          {
            conversationId: conversation.id,
            channel: incoming.channel,
            channelUserId: incoming.senderId,
            customerName: incoming.senderName,
            customerPhone: incoming.senderPhone,
            mediaUrl: incoming.mediaUrl,
          }
        );

        toolResults.push({ toolUseId: block.id, result });
      } catch (error) {
        logger.error({ err: error, tool: block.name }, 'Tool execution failed');
        toolResults.push({ toolUseId: block.id, result: 'Tool execution failed' });
      }
    }
  }

  // If there were tool calls, get the final response via continuation
  if (response.stop_reason === 'tool_use' && toolResults.length > 0) {
    // Use the pre-built messageHistory (before any saves) to avoid duplication.
    // Structure: [history...] + [Claude's tool-use response] + [tool results]
    const continuationMessages: Anthropic.MessageParam[] = [
      ...messageHistory,
      { role: 'assistant' as const, content: response.content },
      {
        role: 'user' as const,
        content: toolResults.map(tr => ({
          type: 'tool_result' as const,
          tool_use_id: tr.toolUseId,
          content: tr.result,
        })),
      },
    ];

    const followUp = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `${systemPrompt}\n\n${buildConversationContext(conversation)}`,
      tools: AI_TOOLS,
      messages: continuationMessages,
    });

    // The follow-up text is the actual reply to send to the customer
    textResponse = '';
    for (const block of followUp.content) {
      if (block.type === 'text') {
        textResponse += block.text;
      }
    }

    if (textResponse) {
      await saveMessage(conversation.id, 'assistant', textResponse);
    }
  } else {
    // No tool calls — save the direct text response
    if (textResponse) {
      await saveMessage(conversation.id, 'assistant', textResponse);
    }
  }

  // Send the final text response to the customer
  if (textResponse) {
    await sendTextReply(incoming.channel, incoming.senderId, textResponse);
  }
}
