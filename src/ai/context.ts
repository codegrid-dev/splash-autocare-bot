import type Anthropic from '@anthropic-ai/sdk';
import { getRecentMessages, type MessageRow } from '../db/repositories/messages.js';
import { type ConversationRow } from '../db/repositories/conversations.js';

/**
 * Build the message history for Claude from the database.
 * Converts stored messages into Claude's message format.
 */
export async function buildMessageHistory(
  conversation: ConversationRow,
  limit: number = 20
): Promise<Anthropic.MessageParam[]> {
  const dbMessages = await getRecentMessages(conversation.id, limit);

  const claudeMessages: Anthropic.MessageParam[] = [];

  for (const msg of dbMessages) {
    if (msg.role === 'user') {
      claudeMessages.push({
        role: 'user',
        content: msg.content,
      });
    } else if (msg.role === 'assistant') {
      claudeMessages.push({
        role: 'assistant',
        content: msg.content,
      });
    }
    // 'system' and 'tool' messages are handled differently
  }

  // Ensure the conversation starts with a user message (Claude requirement)
  if (claudeMessages.length > 0 && claudeMessages[0].role !== 'user') {
    claudeMessages.shift();
  }

  // Ensure alternating user/assistant pattern
  return ensureAlternatingRoles(claudeMessages);
}

/**
 * Claude requires strictly alternating user/assistant messages.
 * This function merges consecutive same-role messages.
 */
function ensureAlternatingRoles(messages: Anthropic.MessageParam[]): Anthropic.MessageParam[] {
  if (messages.length === 0) return [];

  const result: Anthropic.MessageParam[] = [messages[0]];

  for (let i = 1; i < messages.length; i++) {
    const prev = result[result.length - 1];
    const curr = messages[i];

    if (prev.role === curr.role) {
      // Merge consecutive same-role messages
      const prevContent = typeof prev.content === 'string' ? prev.content : '';
      const currContent = typeof curr.content === 'string' ? curr.content : '';
      result[result.length - 1] = {
        role: prev.role,
        content: `${prevContent}\n${currContent}`,
      };
    } else {
      result.push(curr);
    }
  }

  return result;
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
