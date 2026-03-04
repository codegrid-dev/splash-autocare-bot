import { query } from '../client.js';

export interface MessageRow {
  id: number;
  conversation_id: number;
  role: string;
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: Date;
}

export async function saveMessage(
  conversationId: number,
  role: 'user' | 'assistant' | 'system' | 'tool',
  content: string,
  metadata?: Record<string, unknown>
): Promise<MessageRow> {
  const result = await query<MessageRow>(
    `INSERT INTO messages (conversation_id, role, content, metadata)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [conversationId, role, content, metadata ? JSON.stringify(metadata) : null]
  );
  return result.rows[0];
}

/**
 * Get recent messages for a conversation (for AI context).
 * Returns messages in chronological order.
 */
export async function getRecentMessages(
  conversationId: number,
  limit: number = 20
): Promise<MessageRow[]> {
  const result = await query<MessageRow>(
    `SELECT * FROM messages
     WHERE conversation_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [conversationId, limit]
  );
  return result.rows.reverse(); // Return in chronological order
}
