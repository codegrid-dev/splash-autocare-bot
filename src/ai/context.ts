import type OpenAI from 'openai';
import { getRecentMessages } from '../db/repositories/messages.js';
import { type ConversationRow } from '../db/repositories/conversations.js';

/**
 * Build the message history for OpenAI from the database.
 * Converts stored messages into OpenAI's message format.
 */
export async function buildMessageHistory(
  conversation: ConversationRow,
  limit: number = 20
): Promise<OpenAI.ChatCompletionMessageParam[]> {
  const dbMessages = await getRecentMessages(conversation.id, limit);

  const messages: OpenAI.ChatCompletionMessageParam[] = [];

  for (const msg of dbMessages) {
    if (msg.role === 'user') {
      messages.push({
        role: 'user',
        content: msg.content,
      });
    } else if (msg.role === 'assistant') {
      messages.push({
        role: 'assistant',
        content: msg.content,
      });
    }
  }

  return messages;
}

/**
 * Build a context prefix to prepend to the system prompt
 * with conversation-specific information.
 */
export function buildConversationContext(conversation: ConversationRow): string {
  const parts: string[] = [];

  parts.push(`[Conversation Info]`);
  parts.push(`Channel: ${conversation.channel}`);
  parts.push(`Language: ${conversation.language === 'en' ? 'English' : 'Spanish'}`);

  if (conversation.customer_name) {
    parts.push(`Customer Name: ${conversation.customer_name}`);
  }

  if (conversation.service_interest) {
    parts.push(`Service Interest: ${conversation.service_interest}`);
  }

  if (conversation.vehicle_info) {
    const v = conversation.vehicle_info;
    parts.push(`Vehicle: ${v.year || ''} ${v.make || ''} ${v.model || ''} (${v.size || 'unknown size'})`);
  }

  return parts.join('\n');
}
