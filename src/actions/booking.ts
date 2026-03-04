import { env } from '../config/env.js';
import { sendBookingLink } from '../channels/sender.js';
import type { ToolContext } from './index.js';
import type { Channel } from '../channels/types.js';

export async function handleBookingLink(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const message = (input.message as string) || 'Book your appointment here:';
  const serviceId = input.service_id as string;

  await sendBookingLink(
    context.channel as Channel,
    context.channelUserId,
    message,
    env.wixBookingUrl
  );

  return `Booking link sent for service: ${serviceId}`;
}

export async function handleBookEvaluation(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  // For ceramic evaluations, we capture the lead AND notify Ignacio
  const { handleLeadCapture } = await import('./lead-capture.js');
  const { handleNotifyIgnacio } = await import('./notification.js');

  const vehicleDesc = [input.vehicle_year, input.vehicle_make, input.vehicle_model]
    .filter(Boolean).join(' ') || 'N/A';

  // Capture lead with separate vehicle fields (year, make, model stored individually)
  await handleLeadCapture(
    {
      lead_type: 'ceramic',
      full_name: input.full_name,
      phone: input.phone,
      vehicle_year: input.vehicle_year,
      vehicle_make: input.vehicle_make,
      vehicle_model: input.vehicle_model,
      vehicle_size: input.vehicle_size,
      preferred_datetime: input.preferred_datetime,
      service_interested: 'ceramic_evaluation',
      notes: input.notes,
    },
    context
  );

  // Notify Ignacio
  await handleNotifyIgnacio(
    {
      reason: 'ceramic_lead',
      customer_name: input.full_name || 'Unknown',
      customer_phone: input.phone || context.customerPhone || 'Not provided',
      summary: `Evaluation visit requested. Vehicle: ${vehicleDesc}. Preferred time: ${input.preferred_datetime || 'Not specified'}.${input.notes ? ` Notes: ${input.notes}` : ''}`,
    },
    context
  );

  return 'Evaluation visit booked. Lead captured and Ignacio notified.';
}
