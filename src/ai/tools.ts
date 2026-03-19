import type OpenAI from 'openai';

/**
 * Tool definitions for OpenAI's function calling.
 * The AI uses these to trigger business actions.
 */
export const AI_TOOLS: OpenAI.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'send_booking_link',
      description: 'Send the Wix booking website link to the customer so they can book a service. Use this for: Maintenance Wash, Basic Detail, Full Detail, Headlight Restore, Chassis.',
      parameters: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: 'A message to accompany the booking link',
          },
          service_id: {
            type: 'string',
            description: 'The service being booked',
            enum: ['maintenance_wash', 'basic_detail', 'full_detail', 'headlight_restore', 'chassis'],
          },
        },
        required: ['message', 'service_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'capture_lead',
      description: 'Capture a qualified lead (for ceramic coating, wraps, or special cases). Saves to database and Google Sheets, notifies Ignacio via WhatsApp.',
      parameters: {
        type: 'object',
        properties: {
          lead_type: {
            type: 'string',
            enum: ['ceramic', 'wrap', 'domicile', 'general'],
          },
          full_name: { type: 'string', description: 'Customer full name' },
          phone: { type: 'string', description: 'Customer phone number' },
          vehicle_year: { type: 'string' },
          vehicle_make: { type: 'string' },
          vehicle_model: { type: 'string' },
          vehicle_size: { type: 'string', enum: ['car', 'suv', 'pickup', 'xl'] },
          service_interested: { type: 'string' },
          preferred_datetime: { type: 'string', description: 'Preferred date/time for evaluation visit' },
          paint_issues: { type: 'string' },
          budget_range: { type: 'string' },
          car_sleeps: { type: 'string', enum: ['indoor', 'outdoor'] },
          wash_frequency: { type: 'string' },
          domicile: { type: 'boolean' },
          domicile_address: { type: 'string' },
          notes: { type: 'string', description: 'Any additional context' },
        },
        required: ['lead_type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'book_evaluation',
      description: 'Book an in-shop evaluation visit for ceramic coating. This is the PRIMARY GOAL for ceramic inquiries. Also captures the lead.',
      parameters: {
        type: 'object',
        properties: {
          full_name: { type: 'string' },
          phone: { type: 'string' },
          vehicle_year: { type: 'string', description: 'Vehicle year (e.g. 2022)' },
          vehicle_make: { type: 'string', description: 'Vehicle brand (e.g. Toyota)' },
          vehicle_model: { type: 'string', description: 'Vehicle model (e.g. Camry)' },
          vehicle_size: { type: 'string', enum: ['car', 'suv', 'pickup', 'xl'] },
          preferred_datetime: { type: 'string', description: 'When they want to come for evaluation' },
          notes: { type: 'string' },
        },
        required: ['full_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_discount',
      description: 'Generate a 5% discount code for the customer. Use during Day 7 follow-ups or when strategically appropriate to close a sale.',
      parameters: {
        type: 'object',
        properties: {
          customer_name: { type: 'string' },
          service: { type: 'string', description: 'Service the discount applies to' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'notify_ignacio',
      description: 'Send a WhatsApp notification to Ignacio (the owner). Use when: ceramic lead is ready, wraps photos received, human handoff needed, bot cannot resolve an issue.',
      parameters: {
        type: 'object',
        properties: {
          reason: {
            type: 'string',
            enum: ['ceramic_lead', 'wrap_inquiry', 'handoff_request', 'complaint', 'cannot_resolve', 'discount_issued'],
          },
          customer_name: { type: 'string' },
          customer_phone: { type: 'string' },
          summary: { type: 'string', description: 'Brief summary of the situation' },
        },
        required: ['reason', 'summary'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'store_media',
      description: 'Store a media file (image) received from the customer. Used for wrap inquiries when customers send photos of their vehicle.',
      parameters: {
        type: 'object',
        properties: {
          description: { type: 'string', description: 'What the image shows' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'handoff_human',
      description: 'End the bot conversation and direct the customer to call Splash Autocare directly. Use for: unresolvable issues, explicit request to speak with a person, off-topic complaints.',
      parameters: {
        type: 'object',
        properties: {
          reason: { type: 'string', description: 'Why handoff is happening' },
        },
        required: ['reason'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_followup',
      description: 'Schedule the follow-up sequence (Day 1, 3, 7, 12) for when a customer stops responding. The system will automatically send reminders.',
      parameters: {
        type: 'object',
        properties: {
          service_context: { type: 'string', description: 'What service they were asking about' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_conversation',
      description: 'Update conversation metadata when you learn new information about the customer or their needs.',
      parameters: {
        type: 'object',
        properties: {
          language: { type: 'string', enum: ['es', 'en'] },
          service_interest: { type: 'string' },
          customer_name: { type: 'string' },
          vehicle_info: {
            type: 'object',
            properties: {
              year: { type: 'string' },
              make: { type: 'string' },
              model: { type: 'string' },
              size: { type: 'string', enum: ['car', 'suv', 'pickup', 'xl'] },
            },
          },
        },
        required: [],
      },
    },
  },
];
