import { query } from '../client.js';
import { FOLLOWUP_CONFIG } from '../../config/constants.js';

export interface FollowUpRow {
  id: number;
  conversation_id: number;
  channel: string;
  channel_user_id: string;
  day: number;
  scheduled_at: Date;
  sent_at: Date | null;
  status: string;
  service_context: string | null;
  created_at: Date;
}

/**
 * Schedule the full follow-up sequence for a conversation.
 * Creates entries for Day 1, 3, 7, and 12 (final).
 * Skips any day that already has a pending entry (prevents duplicates).
 */
export async function scheduleFollowUpSequence(
  conversationId: number,
  channel: string,
  channelUserId: string,
  serviceContext?: string
): Promise<void> {
  // Truncate service_context to fit the column (safety guard)
  const safeContext = serviceContext ? serviceContext.substring(0, 200) : null;

  for (const day of FOLLOWUP_CONFIG.days) {
    // Use parameterized interval arithmetic (avoids string interpolation in SQL)
    // Only insert if no pending entry exists for this conversation+day
    await query(
      `INSERT INTO follow_ups (conversation_id, channel, channel_user_id, day, scheduled_at, service_context)
       SELECT $1, $2, $3, $4, NOW() + ($4 * INTERVAL '1 day'), $5
       WHERE NOT EXISTS (
         SELECT 1 FROM follow_ups
         WHERE conversation_id = $1 AND day = $4 AND status = 'pending'
       )`,
      [conversationId, channel, channelUserId, day, safeContext]
    );
  }
}

/**
 * Get all pending follow-ups that are due to be sent.
 */
export async function getDueFollowUps(): Promise<FollowUpRow[]> {
  const result = await query<FollowUpRow>(
    `SELECT * FROM follow_ups
     WHERE status = 'pending' AND scheduled_at <= NOW()
     ORDER BY scheduled_at`
  );
  return result.rows;
}

/**
 * Mark a follow-up as sent.
 */
export async function markFollowUpSent(id: number): Promise<void> {
  await query(
    `UPDATE follow_ups SET status = 'sent', sent_at = NOW() WHERE id = $1`,
    [id]
  );
}

/**
 * Cancel all pending follow-ups for a conversation.
 * Called when a customer responds.
 */
export async function cancelPendingFollowUps(conversationId: number): Promise<void> {
  await query(
    `UPDATE follow_ups SET status = 'cancelled' WHERE conversation_id = $1 AND status = 'pending'`,
    [conversationId]
  );
}
