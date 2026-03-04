import type { OutgoingMessage, Channel } from './types.js';
import { sendMessengerMessage } from './facebook.js';
import { sendInstagramMessage } from './instagram.js';
import { sendWhatsAppMessage } from './whatsapp.js';
import { logger } from '../utils/logger.js';

/**
 * Unified message sender — routes to the correct channel.
 */
export async function sendMessage(msg: OutgoingMessage): Promise<void> {
  try {
    switch (msg.channel) {
      case 'facebook':
        await sendMessengerMessage(msg);
        break;
      case 'instagram':
        await sendInstagramMessage(msg);
        break;
      case 'whatsapp':
        await sendWhatsAppMessage(msg);
        break;
      default:
        logger.error({ channel: msg.channel }, 'Unknown channel for sending');
    }
  } catch (error) {
    logger.error({ err: error, channel: msg.channel, recipientId: msg.recipientId }, 'Failed to send message');
    throw error;
  }
}

/**
 * Send a text reply to a user on the same channel they messaged from.
 */
export async function sendTextReply(channel: Channel, recipientId: string, text: string): Promise<void> {
  await sendMessage({ channel, recipientId, text });
}

/**
 * Send a booking link message with channel-appropriate formatting.
 */
export async function sendBookingLink(channel: Channel, recipientId: string, text: string, url: string): Promise<void> {
  if (channel === 'whatsapp' || channel === 'facebook') {
    await sendMessage({
      channel,
      recipientId,
      text,
      buttons: [{ type: 'url', title: 'Book Now', payload: url }],
    });
  } else {
    // Instagram doesn't support button templates
    await sendMessage({
      channel,
      recipientId,
      text: `${text}\n\n${url}`,
    });
  }
}
