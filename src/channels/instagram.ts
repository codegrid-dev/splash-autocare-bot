import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { IncomingMessage, OutgoingMessage } from './types.js';

interface InstagramEvent {
  sender: { id: string };
  recipient: { id: string };
  timestamp: number;
  message?: {
    mid: string;
    text?: string;
    is_echo?: boolean;  // True when this is the page's own outgoing message
    attachments?: Array<{
      type: string;
      payload: { url: string };
    }>;
  };
}

export function parseInstagramMessage(event: unknown): IncomingMessage | null {
  const e = event as InstagramEvent;

  if (!e.sender?.id) return null;
  if (!e.message) return null;

  // Filter out echo events — the page's own outgoing messages come back as webhooks.
  // Without this, the bot would re-process every message it sends (infinite loop).
  if (e.message.is_echo) return null;

  const message: IncomingMessage = {
    channel: 'instagram',
    senderId: e.sender.id,
    timestamp: e.timestamp || Date.now(),
    rawPayload: event,
  };

  if (e.message.text) {
    message.text = e.message.text;
  }

  // Handle image attachments (for wraps)
  if (e.message.attachments) {
    const imageAttachment = e.message.attachments.find(a => a.type === 'image');
    if (imageAttachment) {
      message.mediaUrl = imageAttachment.payload.url;
      message.mediaType = 'image';
    }
  }

  return message;
}

export async function sendInstagramMessage(msg: OutgoingMessage): Promise<void> {
  const url = `https://graph.facebook.com/v21.0/me/messages?access_token=${env.metaPageAccessToken}`;

  const body: Record<string, unknown> = {
    recipient: { id: msg.recipientId },
    messaging_type: 'RESPONSE',
  };

  // Instagram DM supports text and links but NOT button templates
  if (msg.text) {
    body.message = { text: msg.text };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error({ status: response.status, body: errorText }, 'Failed to send Instagram message');
    throw new Error(`Instagram send failed: ${response.status}`);
  }

  logger.debug({ recipientId: msg.recipientId }, 'Instagram message sent');
}
