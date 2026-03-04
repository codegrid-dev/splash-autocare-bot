import { logger } from '../utils/logger.js';
import type { IncomingMessage, Channel } from './types.js';
import { parseMessengerMessage } from './facebook.js';
import { parseInstagramMessage } from './instagram.js';
import { parseWhatsAppMessage } from './whatsapp.js';

interface WebhookEntry {
  id: string;
  time: number;
  messaging?: unknown[];
  changes?: unknown[];
}

interface WebhookBody {
  object: string;
  entry: WebhookEntry[];
}

/**
 * Routes incoming Meta webhook payloads to the appropriate channel parser.
 * Meta sends all webhooks (FB, IG, WA) to the same endpoint.
 */
export function routeIncomingWebhook(body: WebhookBody): IncomingMessage[] {
  const messages: IncomingMessage[] = [];

  if (!body.entry || !Array.isArray(body.entry)) {
    logger.warn('Webhook body has no entries');
    return messages;
  }

  for (const entry of body.entry) {
    // Facebook Messenger & Instagram use 'messaging' array
    if (entry.messaging) {
      for (const event of entry.messaging) {
        const parsed = parseMessagingEvent(body.object, event);
        if (parsed) messages.push(parsed);
      }
    }

    // WhatsApp uses 'changes' array
    if (entry.changes) {
      for (const change of entry.changes) {
        const parsed = parseWhatsAppChange(change);
        if (parsed) messages.push(...parsed);
      }
    }
  }

  return messages;
}

function parseMessagingEvent(objectType: string, event: unknown): IncomingMessage | null {
  if (objectType === 'instagram') {
    return parseInstagramMessage(event);
  }
  // Default to Facebook Messenger
  return parseMessengerMessage(event);
}

function parseWhatsAppChange(change: unknown): IncomingMessage[] {
  return parseWhatsAppMessage(change);
}
