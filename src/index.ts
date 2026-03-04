import { env } from './config/env.js';
import { buildApp } from './server/app.js';
import { testConnection } from './db/client.js';
import { startFollowUpScheduler } from './followup/scheduler.js';
import { logger } from './utils/logger.js';

async function main() {
  logger.info('Starting Splash Autocare Bot...');

  // Test database connection
  const dbConnected = await testConnection();
  if (!dbConnected) {
    logger.error('Cannot start without database connection');
    process.exit(1);
  }

  // Build and start the server
  const app = buildApp();

  await app.listen({ port: env.port, host: env.host });
  logger.info({ port: env.port, host: env.host }, 'Server started');

  // Start follow-up scheduler
  startFollowUpScheduler();

  logger.info('Splash Autocare Bot is running');
}

main().catch(err => {
  logger.error({ err }, 'Failed to start');
  process.exit(1);
});
