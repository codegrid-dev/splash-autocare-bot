import { BUSINESS_INFO } from '../config/constants.js';

export interface FollowUpTemplate {
  day: number;
  textEs: (name: string, service: string) => string;
  textEn: (name: string, service: string) => string;
  whatsappTemplateName: string;
}

export const FOLLOWUP_TEMPLATES: FollowUpTemplate[] = [
  // Day 1: Friendly reminder
  {
    day: 1,
    whatsappTemplateName: 'followup_day1',
    textEs: (name, service) =>
      `¡Hola${name ? ` ${name}` : ''}! Notamos que estabas interesado/a en ${service || 'nuestros servicios'} en Splash Autocare. ¿Todavía estás pensando en ello? Estamos aquí para ayudarte con cualquier pregunta. ¡Responde cuando gustes!`,
    textEn: (name, service) =>
      `Hi${name ? ` ${name}` : ''}! We noticed you were interested in ${service || 'our services'} at Splash Autocare. Still thinking about it? We're here to help with any questions. Reply anytime!`,
  },

  // Day 3: Educational + value
  {
    day: 3,
    whatsappTemplateName: 'followup_day3',
    textEs: (name, service) =>
      `¡Hola${name ? ` ${name}` : ''}! ¿Sabías que el 99% de las personas lavan su carro incorrectamente? Usar jabón de fregar como Dawn elimina toda la protección de tu pintura. En Splash Autocare usamos productos profesionales que protegen tu vehículo. ¿Te gustaría saber más sobre ${service || 'cómo proteger tu carro'}?`,
    textEn: (name, service) =>
      `Hi${name ? ` ${name}` : ''}! Did you know that 99% of people wash their car incorrectly? Using dish soap like Dawn strips all protection from your paint. At Splash Autocare we use professional products that protect your vehicle. Would you like to learn more about ${service || 'how to protect your car'}?`,
  },

  // Day 7: 5% discount offer
  {
    day: 7,
    whatsappTemplateName: 'followup_day7_discount',
    textEs: (name, _service) =>
      `¡Hola${name ? ` ${name}` : ''}! Queremos que te sientas bienvenido/a en Splash Autocare. Tenemos un 5% de descuento especial para ti. Tu código será proporcionado al responder. ¿Te interesa?`,
    textEn: (name, _service) =>
      `Hi${name ? ` ${name}` : ''}! We want you to feel welcome at Splash Autocare. We have a special 5% discount just for you. Your code will be provided when you reply. Interested?`,
  },

  // Day 12: Final attempt
  {
    day: 12,
    whatsappTemplateName: 'followup_final',
    textEs: (name, _service) =>
      `¡Hola${name ? ` ${name}` : ''}! Solo quería verificar una última vez. En Splash Autocare estamos listos cuando tú lo estés. Si tienes alguna pregunta, no dudes en escribirnos o llamarnos al ${BUSINESS_INFO.phones.business}. ¡Que tengas un excelente día!`,
    textEn: (name, _service) =>
      `Hi${name ? ` ${name}` : ''}! Just checking in one last time. At Splash Autocare we're ready whenever you are. If you have any questions, don't hesitate to message us or call ${BUSINESS_INFO.phones.business}. Have a great day!`,
  },
];

export function getTemplateForDay(day: number): FollowUpTemplate | undefined {
  return FOLLOWUP_TEMPLATES.find(t => t.day === day);
}
