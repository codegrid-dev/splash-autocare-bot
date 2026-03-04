/**
 * Simple language detection for Spanish vs English.
 * Checks for common Spanish words and patterns.
 */

const SPANISH_INDICATORS = [
  /\b(hola|buenos?\s*días|buenas?\s*tardes|buenas?\s*noches)\b/i,
  /\b(quiero|necesito|tengo|puedo|cuánto|cómo|dónde|cuándo|qué)\b/i,
  /\b(carro|guagua|vehiculo|vehículo|lavado|precio|cita|servicio)\b/i,
  /\b(cerámica|detallado|pulido|brillo|pintura|cristales)\b/i,
  /\b(por favor|gracias|disculpa|perdón)\b/i,
  /\b(está|estoy|están|somos|tiene|tienen|hace|hacen)\b/i,
  /\b(el|la|los|las|un|una|unos|unas|del|al)\b/i,
  /[áéíóúñ¿¡]/,
];

const ENGLISH_INDICATORS = [
  /\b(hello|hi|hey|good\s*(morning|afternoon|evening))\b/i,
  /\b(i\s+want|i\s+need|i\s+have|can\s+i|how\s+much|where|when|what)\b/i,
  /\b(car|vehicle|wash|price|appointment|service|detail)\b/i,
  /\b(ceramic|coating|polish|paint|windows)\b/i,
  /\b(please|thanks|thank\s+you|sorry|excuse)\b/i,
  /\b(the|a|an|is|are|was|were|have|has)\b/i,
];

export type Language = 'es' | 'en';

export function detectLanguage(text: string): Language {
  let spanishScore = 0;
  let englishScore = 0;

  for (const pattern of SPANISH_INDICATORS) {
    if (pattern.test(text)) spanishScore++;
  }

  for (const pattern of ENGLISH_INDICATORS) {
    if (pattern.test(text)) englishScore++;
  }

  // Default to Spanish (Puerto Rico market)
  return englishScore > spanishScore ? 'en' : 'es';
}
