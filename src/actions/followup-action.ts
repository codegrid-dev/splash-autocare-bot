import { scheduleFollowUpSequence } from '../db/repositories/follow-ups.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

export async function handleScheduleFollowup(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const serviceContext = input.service_context as string;

  await scheduleFollowUpSequence(
    context.conversationId,
    context.channel,
    context.channelUserId,
    serviceContext
  );

  logger.info({ conversationId: context.conversationId, serviceContext }, 'Follow-up sequence scheduled');
  return 'Follow-up sequence scheduled (Day 1, 3, 7, 12).';
}
