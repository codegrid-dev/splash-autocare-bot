import { type VehicleSize, VEHICLE_SIZE_RULES } from '../config/constants.js';

/**
 * Known vehicle models mapped to their size category.
 * This is a helper for the AI — the AI itself will also classify vehicles
 * based on context, but this provides definitive mappings for common models.
 */
const KNOWN_VEHICLES: Record<string, VehicleSize> = {
  // Cars
  'civic': 'car', 'corolla': 'car', 'camry': 'car', 'accord': 'car',
  'sentra': 'car', 'altima': 'car', 'mazda3': 'car', 'mazda6': 'car',
  'elantra': 'car', 'sonata': 'car', 'jetta': 'car', 'golf': 'car',
  'mustang': 'car', 'charger': 'car', 'challenger': 'car', 'bmw 3': 'car',
  'bmw 4': 'car', 'mercedes c': 'car', 'audi a4': 'car', 'lexus is': 'car',

  // SUVs
  '4runner': 'suv', 'rav4': 'suv', 'crv': 'suv', 'cr-v': 'suv',
  'explorer': 'suv', 'highlander': 'suv', 'pilot': 'suv', 'tucson': 'suv',
  'santa fe': 'suv', 'rogue': 'suv', 'murano': 'suv', 'pathfinder': 'suv',
  'cherokee': 'suv', 'grand cherokee': 'suv', 'wrangler': 'suv',
  'equinox': 'suv', 'blazer': 'suv', 'cx-5': 'suv', 'cx-50': 'suv',
  'tiguan': 'suv', 'atlas': 'suv', 'bmw x3': 'suv', 'bmw x5': 'suv',
  'mercedes glc': 'suv', 'audi q5': 'suv', 'lexus rx': 'suv',

  // Pickups
  'f-150': 'pickup', 'f150': 'pickup', 'silverado 1500': 'pickup',
  'silverado': 'pickup', 'ram 1500': 'pickup', 'tacoma': 'pickup',
  'ranger': 'pickup', 'colorado': 'pickup', 'frontier': 'pickup',
  'ridgeline': 'pickup', 'tundra': 'pickup', 'canyon': 'pickup',
  'gladiator': 'pickup', 'maverick': 'pickup',

  // XL
  'escalade': 'xl', 'navigator': 'xl', 'suburban': 'xl',
  'expedition': 'xl', 'tahoe': 'xl', 'yukon xl': 'xl',
  'f-250': 'xl', 'f250': 'xl', 'f-350': 'xl', 'f350': 'xl',
  'ram 2500': 'xl', 'ram 3500': 'xl', 'silverado 2500': 'xl',
  'silverado 3500': 'xl', 'sienna': 'xl', 'odyssey': 'xl',
  'pacifica': 'xl', 'carnival': 'xl', 'transit': 'xl',
  'sprinter': 'xl',
};

export function classifyVehicle(model: string): VehicleSize | null {
  const normalized = model.toLowerCase().trim();

  for (const [key, size] of Object.entries(KNOWN_VEHICLES)) {
    if (normalized.includes(key)) {
      return size;
    }
  }

  return null; // Unknown — AI will determine based on conversation
}

export function getVehicleSizeLabel(size: VehicleSize): string {
  return VEHICLE_SIZE_RULES[size].label;
}

export function getVehicleSizeExamples(size: VehicleSize): string[] {
  return [...VEHICLE_SIZE_RULES[size].examples];
}
