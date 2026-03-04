import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { routeIncomingWebhook } from '../../channels/router.js';
import { handleIncomingMessage } from '../../ai/engine.js';

export async function webhookRoutes(app: FastifyInstance) {
  /**
   * GET /webhook — Meta webhook verification
   * Meta sends a challenge to verify the webhook URL.
   */
  app.get('/webhook', async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as Record<string, string>;

    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    if (mode === 'subscribe' && token === env.metaVerifyToken) {
      logger.info('Webhook verified successfully');
      return reply.status(200).send(challenge);
    }

    logger.warn('Webhook verification failed');
    return reply.status(403).send('Forbidden');
  });

  /**
   * POST /webhook — Receive messages from Meta (FB, IG, WA)
   * Must respond 200 quickly; process messages async.
   */
  app.post('/webhook', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, unknown>;

    // Respond immediately (Meta requires 200 within 20 seconds)
    reply.status(200).send('EVENT_RECEIVED');

    // Process messages asynchronously
    try {
      const messages = routeIncomingWebhook(body as never);

      for (const message of messages) {
        if (!message.text && !message.mediaUrl) {
          logger.debug({ channel: message.channel, senderId: message.senderId }, 'Skipping non-text/non-media message');
          continue;
        }

        // Handle each message (async, non-blocking)
        handleIncomingMessage(message).catch(err => {
          logger.error({ err, channel: message.channel, senderId: message.senderId }, 'Error handling message');
        });
      }
    } catch (error) {
      logger.error({ err: error }, 'Error processing webhook');
    }
  });
}
