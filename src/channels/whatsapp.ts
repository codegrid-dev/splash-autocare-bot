import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { IncomingMessage, OutgoingMessage } from './types.js';

interface WAChange {
  value: {
    messaging_product: string;
    metadata: {
      display_phone_number: string;
      phone_number_id: string;
    };
    contacts?: Array<{
      profile: { name: string };
      wa_id: string;
    }>;
    messages?: Array<{
      from: string;
      id: string;
      timestamp: string;
      type: string;
      text?: { body: string };
      image?: { id: string; mime_type: string; caption?: string };
      button?: { text: string; payload: string };
      interactive?: {
        type: string;
        button_reply?: { id: string; title: string };
        list_reply?: { id: string; title: string; description: string };
      };
    }>;
    statuses?: unknown[];
  };
  field: string;
}

export function parseWhatsAppMessage(change: unknown): IncomingMessage[] {
  const c = change as WAChange;
  const messages: IncomingMessage[] = [];

  if (c.field !== 'messages') return messages;
  if (!c.value?.messages) return messages;

  const contacts = c.value.contacts || [];

  for (const msg of c.value.messages) {
    const contact = contacts.find(ct => ct.wa_id === msg.from);

    const incoming: IncomingMessage = {
      channel: 'whatsapp',
      senderId: msg.from,
      senderName: contact?.profile?.name,
      senderPhone: msg.from,
      timestamp: parseInt(msg.timestamp, 10) * 1000,
      rawPayload: change,
    };

    // Text message
    if (msg.type === 'text' && msg.text) {
      incoming.text = msg.text.body;
    }

    // Button reply
    if (msg.type === 'button' && msg.button) {
      incoming.text = msg.button.payload;
    }

    // Interactive reply (button or list)
    if (msg.type === 'interactive' && msg.interactive) {
      if (msg.interactive.button_reply) {
        incoming.text = msg.interactive.button_reply.title;
      } else if (msg.interactive.list_reply) {
        incoming.text = msg.interactive.list_reply.title;
      }
    }

    // Image (for wraps)
    if (msg.type === 'image' && msg.image) {
      incoming.mediaType = 'image';
      // Media URL needs to be fetched via WhatsApp Media API
      incoming.mediaUrl = msg.image.id; // Store media ID, resolve URL later
      if (msg.image.caption) {
        incoming.text = msg.image.caption;
      }
    }

    messages.push(incoming);
  }

  return messages;
}

export async function sendWhatsAppMessage(msg: OutgoingMessage): Promise<void> {
  const url = `https://graph.facebook.com/v21.0/${env.whatsappPhoneNumberId}/messages`;

  let body: Record<string, unknown>;

  if (msg.templateName) {
    // Template message (for follow-ups outside 24h window)
    body = {
      messaging_product: 'whatsapp',
      to: msg.recipientId,
      type: 'template',
      template: {
        name: msg.templateName,
        language: { code: msg.templateLanguage || 'es' },
        components: msg.templateParams ? [
          {
            type: 'body',
            parameters: msg.templateParams.map(p => ({ type: 'text', text: p })),
          },
        ] : undefined,
      },
    };
  } else if (msg.buttons && msg.buttons.length > 0) {
    // Interactive buttons (max 3 for WhatsApp)
    body = {
      messaging_product: 'whatsapp',
      to: msg.recipientId,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: msg.text || '' },
        action: {
          buttons: msg.buttons.slice(0, 3).map((btn, i) => ({
            type: 'reply',
            reply: {
              id: `btn_${i}`,
              title: btn.title.substring(0, 20), // WhatsApp 20 char limit
            },
          })),
        },
      },
    };
  } else if (msg.text) {
    // Plain text message
    body = {
      messaging_product: 'whatsapp',
      to: msg.recipientId,
      type: 'text',
      text: { body: msg.text },
    };
  } else {
    logger.warn('WhatsApp message has no content to send');
    return;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.whatsappAccessToken}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error({ status: response.status, body: errorText }, 'Failed to send WhatsApp message');
    throw new Error(`WhatsApp send failed: ${response.status}`);
  }

  logger.debug({ recipientId: msg.recipientId }, 'WhatsApp message sent');
}

/**
 * Download media from WhatsApp (for wrap images).
 * WhatsApp sends a media ID; we need to fetch the URL, then download.
 */
export async function downloadWhatsAppMedia(mediaId: string): Promise<Buffer> {
  // Step 1: Get media URL
  const urlResponse = await fetch(
    `https://graph.facebook.com/v21.0/${mediaId}`,
    {
      headers: { 'Authorization': `Bearer ${env.whatsappAccessToken}` },
    }
  );

  if (!urlResponse.ok) {
    throw new Error(`Failed to get WhatsApp media URL: ${urlResponse.status}`);
  }

  const urlData = await urlResponse.json() as { url: string };

  // Step 2: Download the actual media
  const mediaResponse = await fetch(urlData.url, {
    headers: { 'Authorization': `Bearer ${env.whatsappAccessToken}` },
  });

  if (!mediaResponse.ok) {
    throw new Error(`Failed to download WhatsApp media: ${mediaResponse.status}`);
  }

  return Buffer.from(await mediaResponse.arrayBuffer());
}
