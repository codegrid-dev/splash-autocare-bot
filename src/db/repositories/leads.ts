import { query } from '../client.js';

export interface LeadRow {
  id: number;
  conversation_id: number | null;
  lead_type: string;
  full_name: string | null;
  phone: string | null;
  vehicle_year: string | null;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_size: string | null;
  service_interested: string | null;
  preferred_datetime: string | null;
  paint_issues: string | null;
  budget_range: string | null;
  car_sleeps: string | null;
  wash_frequency: string | null;
  domicile: boolean;
  domicile_address: string | null;
  channel_source: string | null;
  status: string;
  synced_to_sheets: boolean;
  created_at: Date;
}

export interface CreateLeadData {
  conversationId?: number;
  leadType: 'ceramic' | 'wrap' | 'domicile' | 'general';
  fullName?: string;
  phone?: string;
  vehicleYear?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleSize?: string;
  serviceInterested?: string;
  preferredDatetime?: string;
  paintIssues?: string;
  budgetRange?: string;
  carSleeps?: string;
  washFrequency?: string;
  domicile?: boolean;
  domicileAddress?: string;
  channelSource?: string;
}

export async function createLead(data: CreateLeadData): Promise<LeadRow> {
  const result = await query<LeadRow>(
    `INSERT INTO leads (
      conversation_id, lead_type, full_name, phone,
      vehicle_year, vehicle_make, vehicle_model, vehicle_size,
      service_interested, preferred_datetime, paint_issues, budget_range,
      car_sleeps, wash_frequency, domicile, domicile_address, channel_source
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    RETURNING *`,
    [
      data.conversationId || null, data.leadType, data.fullName || null, data.phone || null,
      data.vehicleYear || null, data.vehicleMake || null, data.vehicleModel || null, data.vehicleSize || null,
      data.serviceInterested || null, data.preferredDatetime || null, data.paintIssues || null, data.budgetRange || null,
      data.carSleeps || null, data.washFrequency || null, data.domicile || false, data.domicileAddress || null,
      data.channelSource || null,
    ]
  );
  return result.rows[0];
}

export async function getUnsyncedLeads(): Promise<LeadRow[]> {
  const result = await query<LeadRow>(
    'SELECT * FROM leads WHERE synced_to_sheets = FALSE ORDER BY created_at'
  );
  return result.rows;
}

export async function markLeadSynced(id: number): Promise<void> {
  await query('UPDATE leads SET synced_to_sheets = TRUE WHERE id = $1', [id]);
}

export async function updateLeadStatus(id: number, status: string): Promise<void> {
  await query('UPDATE leads SET status = $1 WHERE id = $2', [status, id]);
}
