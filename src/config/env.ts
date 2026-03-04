import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optional(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

export const env = {
  // Server
  port: parseInt(optional('PORT', '3000'), 10),
  host: optional('HOST', '0.0.0.0'),
  nodeEnv: optional('NODE_ENV', 'development'),

  // Meta
  metaVerifyToken: required('META_VERIFY_TOKEN'),
  metaAppSecret: required('META_APP_SECRET'),
  metaPageAccessToken: required('META_PAGE_ACCESS_TOKEN'),

  // WhatsApp Cloud API
  whatsappPhoneNumberId: required('WHATSAPP_PHONE_NUMBER_ID'),
  whatsappBusinessAccountId: required('WHATSAPP_BUSINESS_ACCOUNT_ID'),
  whatsappAccessToken: required('WHATSAPP_ACCESS_TOKEN'),

  // Claude AI
  anthropicApiKey: required('ANTHROPIC_API_KEY'),

  // PostgreSQL
  databaseUrl: required('DATABASE_URL'),

  // Google Sheets
  googleSheetsId: required('GOOGLE_SHEETS_ID'),
  googleServiceAccountEmail: required('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
  googlePrivateKey: required('GOOGLE_PRIVATE_KEY'),

  // Business
  ignacioPhone: optional('IGNACIO_PHONE', '787-363-5351'),
  splashPhone: optional('SPLASH_PHONE', '787-702-6289'),
  wixBookingUrl: optional('WIX_BOOKING_URL', 'https://www.splashautopr.com/'),
} as const;
