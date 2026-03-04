import { query } from '../client.js';
import { DISCOUNT_CODE_PREFIX } from '../../config/constants.js';

export interface DiscountCodeRow {
  id: number;
  conversation_id: number | null;
  code: string;
  customer_name: string | null;
  customer_phone: string | null;
  service: string | null;
  status: string;
  created_at: Date;
  used_at: Date | null;
}

/**
 * Generate a unique discount code.
 * Format: SPLASH5-[initials][MMDD] (e.g., SPLASH5-JR0226)
 */
export function generateDiscountCode(customerName?: string): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  let initials = 'XX';
  if (customerName) {
    const parts = customerName.trim().split(/\s+/);
    if (parts.length >= 2) {
      initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    } else if (parts.length === 1) {
      initials = parts[0].substring(0, 2).toUpperCase();
    }
  }

  // Add random suffix to ensure uniqueness
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${DISCOUNT_CODE_PREFIX}-${initials}${month}${day}${rand}`;
}

export async function createDiscountCode(
  conversationId: number | null,
  customerName?: string,
  customerPhone?: string,
  service?: string
): Promise<DiscountCodeRow> {
  let code = generateDiscountCode(customerName);

  // Ensure uniqueness (retry if collision)
  let attempts = 0;
  while (attempts < 5) {
    try {
      const result = await query<DiscountCodeRow>(
        `INSERT INTO discount_codes (conversation_id, code, customer_name, customer_phone, service)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [conversationId, code, customerName || null, customerPhone || null, service || null]
      );
      return result.rows[0];
    } catch (error: unknown) {
      const pgError = error as { code?: string };
      if (pgError.code === '23505') {
        // Unique violation — regenerate code
        code = generateDiscountCode(customerName);
        attempts++;
      } else {
        throw error;
      }
    }
  }

  throw new Error('Failed to generate unique discount code after 5 attempts');
}

export async function markCodeUsed(code: string): Promise<void> {
  await query(
    `UPDATE discount_codes SET status = 'used', used_at = NOW() WHERE code = $1`,
    [code]
  );
}
