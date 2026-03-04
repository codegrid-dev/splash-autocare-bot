import { google } from 'googleapis';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let sheetsClient: ReturnType<typeof google.sheets> | null = null;

function getClient() {
  if (!sheetsClient) {
    const auth = new google.auth.JWT({
      email: env.googleServiceAccountEmail,
      key: env.googlePrivateKey.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsClient = google.sheets({ version: 'v4', auth });
  }
  return sheetsClient;
}

export async function appendRow(sheetName: string, values: (string | number | boolean)[]): Promise<void> {
  try {
    const client = getClient();
    await client.spreadsheets.values.append({
      spreadsheetId: env.googleSheetsId,
      range: `${sheetName}!A:Z`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
    logger.debug({ sheetName }, 'Row appended to Google Sheets');
  } catch (error) {
    logger.error({ err: error, sheetName }, 'Failed to append row to Google Sheets');
    throw error;
  }
}
