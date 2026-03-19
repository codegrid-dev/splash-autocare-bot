import OpenAI from 'openai';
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

const openai = new OpenAI({ apiKey: env.openaiApiKey });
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

    // 4. Build conversation history
    const messageHistory = await buildMessageHistory(conversation);
    const conversationContext = buildConversationContext(conversation);

    // 5. Call OpenAI API
    const response = await callOpenAI(
      conversationContext,
      messageHistory,
      incoming
    );

    // 6. Process response (text + tool calls)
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

async function callOpenAI(
  conversationContext: string,
  messageHistory: OpenAI.ChatCompletionMessageParam[],
  incoming: IncomingMessage
): Promise<OpenAI.ChatCompletion> {
  const fullSystemPrompt = `${systemPrompt}\n\n${conversationContext}`;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: fullSystemPrompt },
    ...(messageHistory.length > 0
      ? messageHistory
      : [{ role: 'user' as const, content: incoming.text || '[Image received]' }]),
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 1024,
    tools: AI_TOOLS,
    messages,
  });

  return response;
}

async function processResponse(
  response: OpenAI.ChatCompletion,
  conversation: ConversationRow,
  incoming: IncomingMessage,
  messageHistory: OpenAI.ChatCompletionMessageParam[]
): Promise<void> {
  const choice = response.choices[0];
  if (!choice) return;

  const message = choice.message;
  let textResponse = message.content || '';
  const toolCalls = message.tool_calls || [];

  // Execute tool calls if any
  if (toolCalls.length > 0) {
    const toolResults: Array<{ toolCallId: string; result: string }> = [];

    for (const toolCall of toolCalls) {
      const toolName = toolCall.function.name;
      const toolInput = JSON.parse(toolCall.function.arguments);

      logger.info({ tool: toolName, input: toolInput }, 'AI tool call');

      try {
        const result = await executeToolCall(
          toolName,
          toolInput as Record<string, unknown>,
          {
            conversationId: conversation.id,
            channel: incoming.channel,
            channelUserId: incoming.senderId,
            customerName: incoming.senderName,
            customerPhone: incoming.senderPhone,
            mediaUrl: incoming.mediaUrl,
          }
        );

        toolResults.push({ toolCallId: toolCall.id, result });
      } catch (error) {
        logger.error({ err: error, tool: toolName }, 'Tool execution failed');
        toolResults.push({ toolCallId: toolCall.id, result: 'Tool execution failed' });
      }
    }

    // Get the final response after tool execution
    const fullSystemPrompt = `${systemPrompt}\n\n${buildConversationContext(conversation)}`;

    const continuationMessages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: fullSystemPrompt },
      ...messageHistory,
      { role: 'assistant', content: message.content, tool_calls: toolCalls },
      ...toolResults.map(tr => ({
        role: 'tool' as const,
        tool_call_id: tr.toolCallId,
        content: tr.result,
      })),
    ];

    const followUp = await openai.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 1024,
      tools: AI_TOOLS,
      messages: continuationMessages,
    });

    const followUpChoice = followUp.choices[0];
    textResponse = followUpChoice?.message?.content || '';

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
