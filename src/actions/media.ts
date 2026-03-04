import { query } from '../db/client.js';
import { downloadWhatsAppMedia } from '../channels/whatsapp.js';
import { handleNotifyIgnacio } from './notification.js';
import { logger } from '../utils/logger.js';
import type { ToolContext } from './index.js';

export async function handleStoreMedia(
  input: Record<string, unknown>,
  context: ToolContext
): Promise<string> {
  const description = (input.description as string) || 'Customer media';

  if (!context.mediaUrl) {
    return 'No media was attached to this message.';
  }

  try {
    let fileData: Buffer | null = null;

    // For WhatsApp, we need to download via Media API
    if (context.channel === 'whatsapp') {
      fileData = await downloadWhatsAppMedia(context.mediaUrl);
    }

    // Store in database
    await query(
      `INSERT INTO media_files (conversation_id, file_url, file_data, file_type, description)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        context.conversationId,
        context.mediaUrl,
        fileData,
        'image',
        description,
      ]
    );

    // Notify Ignacio about the wrap photo
    await handleNotifyIgnacio(
      {
        reason: 'wrap_inquiry',
        customer_name: context.customerName || 'Unknown',
        customer_phone: context.customerPhone || 'Not provided',
        summary: `Customer sent a photo for wrap inquiry: ${description}`,
      },
      context
    );

    logger.info({ conversationId: context.conversationId }, 'Media stored');
    return 'Media file stored and Ignacio notified about the wrap inquiry.';
  } catch (error) {
    logger.error({ err: error }, 'Failed to store media');
    return 'Failed to store the media file.';
  }
}
