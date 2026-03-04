import { getDueFollowUps, markFollowUpSent } from '../db/repositories/follow-ups.js';
import { getConversationById, updateConversation } from '../db/repositories/conversations.js';
import { saveMessage } from '../db/repositories/messages.js';
import { sendMessage } from '../channels/sender.js';
import { getTemplateForDay } from './templates.js';
import { FOLLOWUP_CONFIG } from '../config/constants.js';
import { logger } from '../utils/logger.js';
import type { Channel } from '../channels/types.js';

/**
 * Process all due follow-up messages.
 * Called by the scheduler (cron job).
 */
export async function processDueFollowUps(): Promise<void> {
  const dueFollowUps = await getDueFollowUps();

  if (dueFollowUps.length === 0) return;

  logger.info({ count: dueFollowUps.length }, 'Processing due follow-ups');

  for (const followUp of dueFollowUps) {
    try {
      const conversation = await getConversationById(followUp.conversation_id);
      if (!conversation) {
        logger.warn({ followUpId: followUp.id }, 'Conversation not found for follow-up');
        await markFollowUpSent(followUp.id);
        continue;
      }

      // Skip if conversation is already closed/handoff/discarded
      if (['closed', 'handoff', 'discarded'].includes(conversation.status)) {
        await markFollowUpSent(followUp.id);
        continue;
      }

      const template = getTemplateForDay(followUp.day);
      if (!template) {
        logger.warn({ day: followUp.day }, 'No template found for follow-up day');
        await markFollowUpSent(followUp.id);
        continue;
      }

      const isSpanish = conversation.language === 'es';
      const customerName = conversation.customer_name || '';
      const serviceContext = followUp.service_context || '';

      const text = isSpanish
        ? template.textEs(customerName, serviceContext)
        : template.textEn(customerName, serviceContext);

      const channel = followUp.channel as Channel;

      // For WhatsApp, use template messages (required outside 24h window)
      if (channel === 'whatsapp') {
        await sendMessage({
          channel: 'whatsapp',
          recipientId: followUp.channel_user_id,
          templateName: template.whatsappTemplateName,
          templateParams: [customerName || 'there', serviceContext || 'our services'],
          templateLanguage: conversation.language === 'en' ? 'en' : 'es',
        });
      } else {
        // Facebook and Instagram: send regular message
        await sendMessage({
          channel,
          recipientId: followUp.channel_user_id,
          text,
        });
      }

      // Save the follow-up message to the conversation history.
      // This gives the AI full context if the customer replies later.
      await saveMessage(conversation.id, 'assistant', text);

      // Day 7: add a context note so the AI knows to generate a discount code
      // when the customer responds to this follow-up.
      if (followUp.day === 7) {
        const discountNote = isSpanish
          ? '[Nota del sistema: Se envió una oferta de descuento del 5% al cliente en el seguimiento de Día 7. Si responde, usar la herramienta generate_discount de inmediato para generar su código personalizado.]'
          : '[System note: A 5% discount offer was sent to the customer in the Day 7 follow-up. If they reply, use the generate_discount tool immediately to create their personal code.]';
        await saveMessage(conversation.id, 'assistant', discountNote);
      }

      await markFollowUpSent(followUp.id);

      // If this is the final follow-up, mark conversation as discarded
      if (followUp.day === FOLLOWUP_CONFIG.days[FOLLOWUP_CONFIG.days.length - 1]) {
        await updateConversation(conversation.id, { status: 'discarded' });
        logger.info({ conversationId: conversation.id }, 'Conversation discarded after final follow-up');
      }

      logger.info({
        followUpId: followUp.id,
        day: followUp.day,
        channel,
        conversationId: conversation.id,
      }, 'Follow-up sent');

    } catch (error) {
      logger.error({ err: error, followUpId: followUp.id }, 'Failed to process follow-up');
    }
  }
}
