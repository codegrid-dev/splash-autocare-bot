import { query } from '../client.js';
import type { Channel } from '../../channels/types.js';

export interface ConversationRow {
  id: number;
  channel: string;
  channel_user_id: string;
  language: string;
  status: string;
  service_interest: string | null;
  vehicle_info: Record<string, unknown> | null;
  customer_name: string | null;
  customer_phone: string | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Get or create a conversation for a given channel + user.
 * Uses UPSERT to handle concurrent messages.
 */
export async function getOrCreateConversation(
  channel: Channel,
  channelUserId: string,
  defaults?: { language?: string; customerName?: string; customerPhone?: string }
): Promise<ConversationRow> {
  const result = await query<ConversationRow>(
    `INSERT INTO conversations (channel, channel_user_id, language, customer_name, customer_phone)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (channel, channel_user_id) DO UPDATE SET
       updated_at = NOW(),
       customer_name = COALESCE(EXCLUDED.customer_name, conversations.customer_name),
       customer_phone = COALESCE(EXCLUDED.customer_phone, conversations.customer_phone)
     RETURNING *`,
    [channel, channelUserId, defaults?.language || 'es', defaults?.customerName || null, defaults?.customerPhone || null]
  );

  return result.rows[0];
}

export async function updateConversation(
  id: number,
  updates: Partial<Pick<ConversationRow, 'language' | 'status' | 'service_interest' | 'customer_name' | 'customer_phone'> & { vehicle_info: Record<string, unknown> }>
): Promise<void> {
  const setClauses: string[] = ['updated_at = NOW()'];
  const values: unknown[] = [];
  let paramIdx = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      const dbKey = key === 'vehicle_info' ? 'vehicle_info' : key;
      setClauses.push(`${dbKey} = $${paramIdx}`);
      values.push(key === 'vehicle_info' ? JSON.stringify(value) : value);
      paramIdx++;
    }
  }

  values.push(id);
  await query(
    `UPDATE conversations SET ${setClauses.join(', ')} WHERE id = $${paramIdx}`,
    values
  );
}

export async function getConversationById(id: number): Promise<ConversationRow | null> {
  const result = await query<ConversationRow>(
    'SELECT * FROM conversations WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}
