import { createLead, type CreateLeadData } from '../db/repositories/leads.js';
import { syncLeadToSheets } from '../sheets/sync.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

export async function handleLeadCapture(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const leadData: CreateLeadData = {
    conversationId: context.conversationId,
    leadType: (input.lead_type as CreateLeadData['leadType']) || 'general',
    fullName: (input.full_name as string) || context.customerName,
    phone: (input.phone as string) || context.customerPhone,
    vehicleYear: input.vehicle_year as string,
    vehicleMake: input.vehicle_make as string,
    vehicleModel: input.vehicle_model as string,
    vehicleSize: input.vehicle_size as string,
    serviceInterested: input.service_interested as string,
    preferredDatetime: input.preferred_datetime as string,
    paintIssues: input.paint_issues as string,
    budgetRange: input.budget_range as string,
    carSleeps: input.car_sleeps as string,
    washFrequency: input.wash_frequency as string,
    domicile: input.domicile as boolean,
    domicileAddress: input.domicile_address as string,
    channelSource: context.channel,
  };

  const lead = await createLead(leadData);

  // Sync to Google Sheets (async, non-blocking)
  syncLeadToSheets(lead).catch(err => {
    logger.error({ err, leadId: lead.id }, 'Failed to sync lead to Google Sheets');
  });

  logger.info({ leadId: lead.id, type: leadData.leadType }, 'Lead captured');
  return `Lead captured successfully (ID: ${lead.id})`;
}
