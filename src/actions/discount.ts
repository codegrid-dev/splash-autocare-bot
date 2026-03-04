import { createDiscountCode } from '../db/repositories/discount-codes.js';
import { handleNotifyIgnacio } from './notification.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

export async function handleGenerateDiscount(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const customerName = (input.customer_name as string) || context.customerName;
  const service = input.service as string;

  const discountCode = await createDiscountCode(
    context.conversationId,
    customerName,
    context.customerPhone,
    service
  );

  // Notify Ignacio about the discount
  await handleNotifyIgnacio(
    {
      reason: 'discount_issued',
      customer_name: customerName || 'Unknown',
      customer_phone: context.customerPhone || 'Not provided',
      summary: `5% discount code ${discountCode.code} issued for ${service || 'any service'}.`,
    },
    context
  );

  logger.info({ code: discountCode.code, customerName }, 'Discount code generated');
  return `Discount code generated: ${discountCode.code}. Give this code to the customer for 5% off.`;
}
