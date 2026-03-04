import { env } from '../config/env.js';
import { sendWhatsAppMessage } from '../channels/whatsapp.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

/**
 * Send a WhatsApp notification to Ignacio.
 */
export async function handleNotifyIgnacio(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const reason = input.reason as string;
  const customerName = (input.customer_name as string) || 'Unknown';
  const customerPhone = (input.customer_phone as string) || 'Not provided';
  const summary = (input.summary as string) || '';

  const reasonLabels: Record<string, string> = {
    ceramic_lead: '🔵 CERAMIC LEAD',
    wrap_inquiry: '🟡 WRAP INQUIRY',
    handoff_request: '🟠 HANDOFF REQUEST',
    complaint: '🔴 COMPLAINT',
    cannot_resolve: '⚪ NEEDS ATTENTION',
    discount_issued: '🟢 DISCOUNT ISSUED',
  };

  const label = reasonLabels[reason] || '📋 NOTIFICATION';

  const message = [
    `${label}`,
    `Customer: ${customerName}`,
    `Phone: ${customerPhone}`,
    `Channel: ${context.channel}`,
    ``,
    summary,
  ].join('\n');

  try {
    // WhatsApp Cloud API requires international format without '+'.
    // Puerto Rico uses US country code 1: 787-363-5351 → 17873635351
    await sendWhatsAppMessage({
      channel: 'whatsapp',
      recipientId: '1' + env.ignacioPhone.replace(/[^0-9]/g, ''),
      text: message,
    });

    logger.info({ reason, customerName }, 'Ignacio notified via WhatsApp');
    return 'Ignacio has been notified via WhatsApp.';
  } catch (error) {
    logger.error({ err: error }, 'Failed to notify Ignacio');
    return 'Failed to notify Ignacio. Will retry later.';
  }
}
