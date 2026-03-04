import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { IncomingMessage, OutgoingMessage } from './types.js';

interface MessengerEvent {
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
  postback?: {
    title: string;
    payload: string;
  };
}

export function parseMessengerMessage(event: unknown): IncomingMessage | null {
  const e = event as MessengerEvent;

  if (!e.sender?.id) return null;

  // Only process messages and postbacks
  if (!e.message && !e.postback) return null;

  // Filter out echo events — the page's own outgoing messages come back as webhooks.
  // Without this, the bot would re-process every message it sends (infinite loop).
  if (e.message?.is_echo) return null;

  const message: IncomingMessage = {
    channel: 'facebook',
    senderId: e.sender.id,
    timestamp: e.timestamp || Date.now(),
    rawPayload: event,
  };

  if (e.message?.text) {
    message.text = e.message.text;
  }

  if (e.postback) {
    message.text = e.postback.payload;
  }

  // Handle image attachments (for wraps)
  if (e.message?.attachments) {
    const imageAttachment = e.message.attachments.find(a => a.type === 'image');
    if (imageAttachment) {
      message.mediaUrl = imageAttachment.payload.url;
      message.mediaType = 'image';
    }
  }

  return message;
}

export async function sendMessengerMessage(msg: OutgoingMessage): Promise<void> {
  const url = `https://graph.facebook.com/v21.0/me/messages?access_token=${env.metaPageAccessToken}`;

  const body: Record<string, unknown> = {
    recipient: { id: msg.recipientId },
    messaging_type: 'RESPONSE',
  };

  if (msg.text && msg.buttons && msg.buttons.length > 0) {
    // Button template
    body.message = {
      attachment: {
        type: 'template',
        payload: {
          template_type: 'button',
          text: msg.text,
          buttons: msg.buttons.map(btn => {
            if (btn.type === 'url') {
              return { type: 'web_url', url: btn.payload, title: btn.title };
            }
            return { type: 'postback', title: btn.title, payload: btn.payload };
          }),
        },
      },
    };
  } else if (msg.text) {
    body.message = { text: msg.text };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error({ status: response.status, body: errorText }, 'Failed to send Facebook message');
    throw new Error(`Facebook send failed: ${response.status}`);
  }

  logger.debug({ recipientId: msg.recipientId }, 'Facebook message sent');
}
