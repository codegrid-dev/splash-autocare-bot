import { BUSINESS_INFO } from '../config/constants.js';
import { updateConversation } from '../db/repositories/conversations.js';
import { handleNotifyIgnacio } from './notification.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

export async function handleHandoff(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const reason = (input.reason as string) || 'Customer requested human assistance';

  // Mark conversation as handoff
  await updateConversation(context.conversationId, { status: 'handoff' });

  // Notify Ignacio
  await handleNotifyIgnacio(
    {
      reason: 'handoff_request',
      customer_name: context.customerName || 'Unknown',
      customer_phone: context.customerPhone || 'Not provided',
      summary: `Human handoff requested. Reason: ${reason}`,
    },
    context
  );

  logger.info({ conversationId: context.conversationId, reason }, 'Handoff to human');
  return `Handoff initiated. Direct the customer to call ${BUSINESS_INFO.phones.business}.`;
}
