import { logger } from '../utils/logger.js';
import { handleBookingLink } from './booking.js';
import { handleLeadCapture } from './lead-capture.js';
import { handleBookEvaluation } from './booking.js';
import { handleGenerateDiscount } from './discount.js';
import { handleNotifyIgnacio } from './notification.js';
import { handleStoreMedia } from './media.js';
import { handleHandoff } from './handoff.js';
import { handleScheduleFollowup } from './followup-action.js';
import { handleUpdateConversation } from './update-conversation.js';

export interface ToolContext {
  conversationId: number;
  channel: string;
  channelUserId: string;
  customerName?: string;
  customerPhone?: string;
  mediaUrl?: string;
}

/**
 * Execute a tool call from the AI engine.
 * Routes to the appropriate handler based on tool name.
 */
export async function executeToolCall(
  toolName: string,
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  logger.info({ toolName, conversationId: context.conversationId }, 'Executing tool');

  switch (toolName) {
    case 'send_booking_link':
      return handleBookingLink(input, context);

    case 'capture_lead':
      return handleLeadCapture(input, context);

    case 'book_evaluation':
      return handleBookEvaluation(input, context);

    case 'generate_discount':
      return handleGenerateDiscount(input, context);

    case 'notify_ignacio':
      return handleNotifyIgnacio(input, context);

    case 'store_media':
      return handleStoreMedia(input, context);

    case 'handoff_human':
      return handleHandoff(input, context);

    case 'schedule_followup':
      return handleScheduleFollowup(input, context);

    case 'update_conversation':
      return handleUpdateConversation(input, context);

    default:
      logger.warn({ toolName }, 'Unknown tool called');
      return 'Unknown tool';
  }
}
