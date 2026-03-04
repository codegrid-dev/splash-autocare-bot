import { updateConversation as dbUpdateConversation } from '../db/repositories/conversations.js';
import type { ToolContext } from './index.js';

export async function handleUpdateConversation(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const updates: Record<string, unknown> = {};

  if (input.language) updates.language = input.language;
  if (input.service_interest) updates.service_interest = input.service_interest;
  if (input.customer_name) updates.customer_name = input.customer_name;
  if (input.vehicle_info) updates.vehicle_info = input.vehicle_info;

  if (Object.keys(updates).length > 0) {
    await dbUpdateConversation(context.conversationId, updates as never);
    return `Conversation updated: ${Object.keys(updates).join(', ')}`;
  }

  return 'No updates provided.';
}
