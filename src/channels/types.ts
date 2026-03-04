export type Channel = 'facebook' | 'instagram' | 'whatsapp';

export interface IncomingMessage {
  channel: Channel;
  senderId: string;         // Platform-specific user ID
  senderName?: string;      // Display name if available
  senderPhone?: string;     // Phone number (WhatsApp only)
  text?: string;            // Text content
  mediaUrl?: string;        // Image/media URL (for wraps)
  mediaType?: string;       // 'image', 'video', 'document'
  timestamp: number;
  rawPayload: unknown;      // Original platform payload for reference
}

export interface OutgoingMessage {
  channel: Channel;
  recipientId: string;
  text?: string;
  buttons?: MessageButton[];
  imageUrl?: string;
  templateName?: string;          // WhatsApp template name
  templateParams?: string[];      // WhatsApp template parameters
  templateLanguage?: string;      // WhatsApp template language code (e.g. 'es', 'en')
}

export interface MessageButton {
  type: 'url' | 'postback';
  title: string;
  payload: string;          // URL for 'url' type, callback data for 'postback'
}
