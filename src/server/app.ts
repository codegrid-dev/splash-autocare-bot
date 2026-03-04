import Fastify from 'fastify';
import { logger } from '../utils/logger.js';
import { webhookRoutes } from './routes/webhook.js';
import { healthRoutes } from './routes/health.js';

export function buildApp() {
  const app = Fastify({
    logger: false, // We use our own pino logger
  });

  // Register routes
  app.register(healthRoutes);
  app.register(webhookRoutes);

  // Global error handler
  app.setErrorHandler((error, _request, reply) => {
    logger.error({ err: error }, 'Unhandled error');
    reply.status(500).send({ error: 'Internal Server Error' });
  });

  return app;
}
