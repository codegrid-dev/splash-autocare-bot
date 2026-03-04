import { appendRow } from './client.js';
import { markLeadSynced, type LeadRow } from '../db/repositories/leads.js';
import { logger } from '../utils/logger.js';

// Sheet tab names by lead type
const SHEET_TABS: Record<string, string> = {
  ceramic: 'Ceramic Leads',
  wrap: 'Wrap Leads',
  domicile: 'Domicile Leads',
  general: 'General Leads',
};

/**
 * Sync a single lead to Google Sheets.
 */
export async function syncLeadToSheets(lead: LeadRow): Promise<void> {
  const sheetName = SHEET_TABS[lead.lead_type] || SHEET_TABS.general;

  const row = [
    new Date().toISOString(),
    lead.full_name || '',
    lead.phone || '',
    lead.vehicle_year || '',
    lead.vehicle_make || '',
    lead.vehicle_model || '',
    lead.vehicle_size || '',
    lead.service_interested || '',
    lead.preferred_datetime || '',
    lead.paint_issues || '',
    lead.budget_range || '',
    lead.car_sleeps || '',
    lead.wash_frequency || '',
    lead.domicile ? 'Yes' : 'No',
    lead.domicile_address || '',
    lead.channel_source || '',
    lead.status,
  ];

  try {
    await appendRow(sheetName, row);
    await markLeadSynced(lead.id);
    logger.info({ leadId: lead.id, sheet: sheetName }, 'Lead synced to Google Sheets');
  } catch (error) {
    logger.error({ err: error, leadId: lead.id }, 'Failed to sync lead to Sheets');
    // Don't rethrow — lead is still in DB, sync can be retried
  }
}
