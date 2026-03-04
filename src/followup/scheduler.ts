import cron from 'node-cron';
import { processDueFollowUps } from './processor.js';
import { logger } from '../utils/logger.js';

/**
 * Start the follow-up scheduler.
 * Runs every hour to check for and send due follow-up messages.
 */
export function startFollowUpScheduler(): void {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    logger.info('Follow-up scheduler running');
    try {
      await processDueFollowUps();
    } catch (error) {
      logger.error({ err: error }, 'Follow-up scheduler error');
    }
  });

  logger.info('Follow-up scheduler started (runs every hour)');
}
