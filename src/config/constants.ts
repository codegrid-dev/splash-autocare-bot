// ============================================================
// Splash Autocare — Business Constants
// All pricing, services, rules, and business information
// ============================================================

export type VehicleSize = 'car' | 'suv' | 'pickup' | 'xl';

export type ServiceCategory = 'booking' | 'lead_capture';

export interface PriceByVehicle {
  car: number;
  suv: number;
  pickup: number;
  xl: number;
}

export interface TimeByVehicle {
  car: string;
  suv: string;
  pickup: string;
  xl: string;
}

export interface AddOn {
  name: string;
  nameEs: string;
  price: number;
  description: string;
  descriptionEs: string;
}

export interface Service {
  id: string;
  name: string;
  nameEs: string;
  category: ServiceCategory;
  description: string;
  descriptionEs: string;
  pricing: PriceByVehicle;
  time: TimeByVehicle;
  addOns: AddOn[];
  disclaimers: string[];
  disclaimersEs: string[];
}

// -----------------------------------------------------------
// Vehicle Size Classification
// -----------------------------------------------------------
export const VEHICLE_SIZE_RULES = {
  car: {
    label: 'Car / Carro',
    examples: ['Civic', 'Corolla', 'Camry', 'Accord', 'Sentra', 'Mazda3', 'Elantra'],
  },
  suv: {
    label: 'SUV / Guagua',
    examples: ['4Runner', 'RAV4', 'Explorer', 'CRV', 'Tucson', 'Highlander', 'Pilot'],
  },
  pickup: {
    label: 'Pickup',
    examples: ['F-150', 'Silverado 1500', 'Ram 1500', 'Tacoma', 'Ranger', 'Colorado'],
  },
  xl: {
    label: 'XL',
    examples: ['Escalade', 'Navigator', 'Suburban', 'Expedition', 'F-250', 'F-350', 'Ram 2500', 'Ram 3500', 'Minivans'],
    note: 'Includes large SUVs, minivans, and big trucks (F-250+, Ram 2500+)',
  },
} as const;

// -----------------------------------------------------------
// Services
// -----------------------------------------------------------
export const SERVICES: Service[] = [
  // 1. LAVADO DE MANTENIMIENTO
  {
    id: 'maintenance_wash',
    name: 'Maintenance Wash',
    nameEs: 'Lavado de Mantenimiento',
    category: 'booking',
    description: 'Basic wash for any vehicle. Touches every interior panel with cleaning solution. Perfect for monthly or biweekly service.',
    descriptionEs: 'Lavado básico para cualquier vehículo. Toca cada panel interior con solución de limpieza. Perfecto para servicio mensual o quincenal.',
    pricing: { car: 70, suv: 80, pickup: 90, xl: 100 },
    time: { car: '45min - 1h', suv: '1 - 1.5h', pickup: '1.5h', xl: '2h' },
    addOns: [
      { name: '1 Month Protection', nameEs: 'Protección de 1 mes', price: 29.99, description: '1 month paint protection', descriptionEs: 'Protección de pintura por 1 mes' },
      { name: 'Engine Wash', nameEs: 'Lavado de Motor', price: 29.99, description: 'Engine bay cleaning', descriptionEs: 'Limpieza de motor' },
      { name: 'Plastic Dressing', nameEs: 'Acondicionador de Plásticos', price: 14.99, description: 'Plastic trim dressing', descriptionEs: 'Acondicionamiento de plásticos' },
      { name: 'Leather Clean & Condition', nameEs: 'Limpieza y Acondicionamiento de Cuero', price: 49.99, description: 'Leather cleaning and conditioning', descriptionEs: 'Limpieza y acondicionamiento de cuero' },
      { name: 'Extra Dirty Fee', nameEs: 'Cargo por Suciedad Extra', price: 9.99, description: 'Pet hair, extra sand, car full of trash', descriptionEs: 'Pelo de mascota, arena extra, carro lleno de basura' },
    ],
    disclaimers: [],
    disclaimersEs: [],
  },

  // 2. BASIC DETAIL
  {
    id: 'basic_detail',
    name: 'Basic Detail',
    nameEs: 'Detallado Básico',
    category: 'booking',
    description: 'Created for maintaining ceramic coatings (yearly). Also works as budget-friendly first-time detail. Includes 3-step decontamination, water spot removal, 4-6 month sealant. No polisher used.',
    descriptionEs: 'Creado para mantenimiento de cerámicas (anual). También funciona como opción económica para primer detallado. Incluye descontaminación de 3 pasos, remoción de manchas de agua, sellado de 4-6 meses. No se usa pulidora.',
    pricing: { car: 249.99, suv: 299.99, pickup: 349.99, xl: 399.99 },
    time: { car: '2 - 2.5h', suv: '2.5 - 3h', pickup: '3 - 3.5h', xl: '3.5 - 4h' },
    addOns: [
      { name: 'SiO2 Paste (8 months)', nameEs: 'Pasta SiO2 (8 meses)', price: 49.99, description: 'Lasts up to 8 months with regular washing', descriptionEs: 'Dura hasta 8 meses con lavado regular' },
      { name: 'Leather Scrubbing & Conditioning', nameEs: 'Fregado y Acondicionamiento de Cuero', price: 49.99, description: 'Deep leather cleaning and conditioning', descriptionEs: 'Limpieza profunda y acondicionamiento de cuero' },
      { name: 'Shampoo per Seat', nameEs: 'Shampoo por Asiento', price: 39.99, description: 'Cloth seat shampoo (per seat)', descriptionEs: 'Shampoo de asientos en tela (por asiento)' },
    ],
    disclaimers: [
      'No polisher used on paint.',
      'Sealant lasts 4-6 months — not long-term protection.',
      'Leather seats not scrubbed and cloth seats not shampooed unless add-on purchased.',
    ],
    disclaimersEs: [
      'No se usa pulidora en la pintura.',
      'El sellado dura de 4 a 6 meses — no es protección a largo plazo.',
      'Los asientos de cuero no se friegan ni los de tela se lavan con shampoo a menos que se compre el add-on.',
    ],
  },

  // 3. FULL DETAIL
  {
    id: 'full_detail',
    name: 'Full Detail',
    nameEs: 'Detallado Completo',
    category: 'booking',
    description: 'Best option for first-time detailing. Includes machine polish (3-1: cut+polish+seal), 3-stage decontamination, interior deep clean, leather conditioning, shampoo. Known as "brillo" in Puerto Rico.',
    descriptionEs: 'La mejor opción para tu primer detallado. Incluye pulido a máquina (3-1: corte+pulido+sellado), descontaminación de 3 etapas, limpieza profunda interior, acondicionamiento de cuero, shampoo. Conocido como "brillo" en Puerto Rico.',
    pricing: { car: 349.99, suv: 399.99, pickup: 449.99, xl: 499.99 },
    time: { car: '—', suv: '—', pickup: '—', xl: '—' },
    addOns: [
      { name: 'Seat Removal', nameEs: 'Remoción de Asientos', price: 49.99, description: 'Remove seats for deeper cleaning', descriptionEs: 'Remoción de asientos para limpieza más profunda' },
      { name: 'Art de Shine Ceramic Upgrade (12 months)', nameEs: 'Upgrade Cerámica Art de Shine (12 meses)', price: 99.99, description: 'Replaces 3-1 product with light polish + 12-month Art de Shine ceramic coating on paint and windows', descriptionEs: 'Reemplaza el producto 3-1 con pulido ligero + cerámica Art de Shine de 12 meses en pintura y cristales' },
    ],
    disclaimers: [
      '3-1 polish is NOT a coating or correction — it\'s cut+polish+seal (what people call "brillo").',
      'Window protection lasts 3 months (unless Art de Shine upgrade selected).',
    ],
    disclaimersEs: [
      'El pulido 3-1 NO es una cerámica ni corrección — es corte+pulido+sellado (lo que llaman "brillo").',
      'La protección de cristales dura 3 meses (a menos que se seleccione el upgrade Art de Shine).',
    ],
  },

  // 4. HEADLIGHT RESTORE
  {
    id: 'headlight_restore',
    name: 'Headlight Restore',
    nameEs: 'Restauración de Focos',
    category: 'booking',
    description: 'Standalone service or add-on. Restores opaque headlights with 2-year ceramic protection. Headlights evaluated before work.',
    descriptionEs: 'Servicio individual o add-on. Restaura focos opacos con protección cerámica de 2 años. Los focos se evalúan antes del trabajo.',
    pricing: { car: 150, suv: 150, pickup: 150, xl: 150 },
    time: { car: '~1h', suv: '~1h', pickup: '~1h', xl: '~1h' },
    addOns: [],
    disclaimers: ['Headlights will be evaluated before work for quality purposes.'],
    disclaimersEs: ['Los focos serán evaluados antes del trabajo por razones de calidad.'],
  },

  // 5. CHASSIS
  {
    id: 'chassis',
    name: 'Chassis Detail',
    nameEs: 'Detallado de Chassis',
    category: 'booking',
    description: 'Yearly service. Wheel removal, detailed wheel wash, chassis wash with water-based flushing lubrication. No preparation needed.',
    descriptionEs: 'Servicio anual. Remoción de aros, lavado detallado de aros, lavado de chassis con lubricación a base de agua. No requiere preparación.',
    pricing: { car: 200, suv: 250, pickup: 300, xl: 350 },
    time: { car: '2h', suv: '2h', pickup: '2.5h', xl: '2.5h' },
    addOns: [
      { name: 'Anti-Corrosive Treatment (1 year)', nameEs: 'Tratamiento Anticorrosivo (1 año)', price: 150, description: 'Anti-corrosive treatment lasting 1 year', descriptionEs: 'Tratamiento anticorrosivo con duración de 1 año' },
    ],
    disclaimers: ['Anti-corrosive treatment is an additional $150, not included in base price.'],
    disclaimersEs: ['El tratamiento anticorrosivo es un adicional de $150, no incluido en el precio base.'],
  },

  // 6-9. CERAMIC COATING PACKAGES
  {
    id: 'ceramic_1yr',
    name: 'Ceramic Coating 1 Year',
    nameEs: 'Paquete Cerámica 1 Año',
    category: 'lead_capture',
    description: 'One-step polish for paint and glass. Sealing up to 1 year on paint, plastics, seats, and glass.',
    descriptionEs: 'Un paso de pulido para pintura y cristales. Sellado hasta 1 año en pintura, plásticos, asientos y cristales.',
    pricing: { car: 850, suv: 950, pickup: 1050, xl: 1100 },
    time: { car: '3-4 days', suv: '3-4 days', pickup: '3-4 days', xl: '3-4 days' },
    addOns: [
      { name: 'Rim Coating', nameEs: 'Cerámica de Aros', price: 200, description: 'Ceramic coating for rims', descriptionEs: 'Cerámica para aros' },
    ],
    disclaimers: [],
    disclaimersEs: [],
  },
  {
    id: 'ceramic_3yr',
    name: 'Ceramic Coating 3 Years',
    nameEs: 'Paquete Cerámica 3 Años',
    category: 'lead_capture',
    description: 'Double-step polish for paint and glass. Sealing up to 3 years on paint, plastics, seats, and glass.',
    descriptionEs: 'Doble paso de pulido para pintura y cristales. Sellado hasta 3 años en pintura, plásticos, asientos y cristales.',
    pricing: { car: 1200, suv: 1300, pickup: 1400, xl: 1500 },
    time: { car: '3-4 days', suv: '3-4 days', pickup: '3-4 days', xl: '3-4 days' },
    addOns: [
      { name: 'Rim Coating', nameEs: 'Cerámica de Aros', price: 200, description: 'Ceramic coating for rims', descriptionEs: 'Cerámica para aros' },
    ],
    disclaimers: [],
    disclaimersEs: [],
  },
  {
    id: 'ceramic_5yr',
    name: 'Ceramic Coating 5 Years',
    nameEs: 'Paquete Cerámica 5 Años',
    category: 'lead_capture',
    description: 'Double-step polish for paint and glass. Sealing up to 5 years on paint, plastics, seats, and glass.',
    descriptionEs: 'Doble paso de pulido para pintura y cristales. Sellado hasta 5 años en pintura, plásticos, asientos y cristales.',
    pricing: { car: 1600, suv: 1700, pickup: 1900, xl: 2000 },
    time: { car: '3-4 days', suv: '3-4 days', pickup: '3-4 days', xl: '3-4 days' },
    addOns: [
      { name: 'Rim Coating', nameEs: 'Cerámica de Aros', price: 200, description: 'Ceramic coating for rims', descriptionEs: 'Cerámica para aros' },
    ],
    disclaimers: [],
    disclaimersEs: [],
  },
  {
    id: 'ceramic_7yr',
    name: 'Ceramic Coating 7 Years',
    nameEs: 'Paquete Cerámica 7 Años',
    category: 'lead_capture',
    description: 'Double-step polish for paint and glass. Sealing up to 7 years on paint, plastics, seats, and glass.',
    descriptionEs: 'Doble paso de pulido para pintura y cristales. Sellado hasta 7 años en pintura, plásticos, asientos y cristales.',
    pricing: { car: 2000, suv: 2200, pickup: 2400, xl: 2600 },
    time: { car: '3-4 days', suv: '3-4 days', pickup: '3-4 days', xl: '3-4 days' },
    addOns: [
      { name: 'Rim Coating', nameEs: 'Cerámica de Aros', price: 200, description: 'Ceramic coating for rims', descriptionEs: 'Cerámica para aros' },
    ],
    disclaimers: [],
    disclaimersEs: [],
  },
];

// -----------------------------------------------------------
// Ceramic Coating General Info
// -----------------------------------------------------------
export const CERAMIC_INFO = {
  daysInShop: '3-4 days',
  depositPercent: 20,
  warrantyConditions: [
    'Must come quarterly to wash at Splash Autocare',
    'Warranty voided if vehicle is washed outside Splash and treatment gets affected',
  ],
  warrantyConditionsEs: [
    'Debe venir trimestralmente a lavar en Splash Autocare',
    'La garantía se anula si el vehículo se lava fuera de Splash y el tratamiento se ve afectado',
  ],
  evaluationRequired: true,
  pricingShownByBot: false, // CRITICAL: Bot does NOT show ceramic pricing
  sellingPoint: 'If you want to preserve your vehicle and maintain it in prestige conditions, a long-lasting protection needs to be applied.',
  sellingPointEs: 'Si quieres preservar tu vehículo y mantenerlo en condiciones de prestigio, se necesita aplicar una protección duradera.',
  qualificationCriteria: {
    strongCandidates: ['New vehicle owner', 'Car sleeps outside (outdoor)', 'High-end / luxury vehicle'],
    cautionCases: ['First-time customer wanting to try first', 'Wants to try with another vehicle first'],
  },
};

// -----------------------------------------------------------
// Domicile Service
// -----------------------------------------------------------
export const DOMICILE = {
  fee: 10,
  availableFor: ['maintenance_wash'],
  coverageArea: ['San Juan', 'Carolina', 'Guaynabo', 'Bayamón'],
  coverageAreaNote: 'Metro area only',
};

// -----------------------------------------------------------
// Business Information
// -----------------------------------------------------------
export const BUSINESS_INFO = {
  name: 'Splash Autocare',
  address: '1417 Cll 20 S O, San Juan, 00923',
  hours: 'Monday to Friday, 8:00 AM - 5:30 PM',
  weekends: 'Closed',
  cancellation: '48 hours prior to appointment date',
  walkIns: 'Accepted for consulting and quoting only, not for services',
  appointments: 'Required for all services, should be made 1 week in advance',
  paymentMethods: ['Cash', 'ATH Móvil', 'Credit Card (POS)', 'Payment Link'],
  tax: 'Not charged',
  waitingArea: 'Yes — AC, coffee, snacks, clean environment',
  phones: {
    ignacioPersonal: '787-363-5351',
    business: '787-702-6289',
  },
  email: 'splashcarwashpr@gmail.com',
  website: 'https://www.splashautopr.com/',
  instagram: 'https://www.instagram.com/splashautocare_pr/',
};

// -----------------------------------------------------------
// Wraps
// -----------------------------------------------------------
export const WRAPS = {
  description: 'Custom vehicle wraps — quotes made in-shop only',
  botFlow: 'Ask customer to send photos (part/car + desired color) → forward to Ignacio → schedule evaluation visit',
};

// -----------------------------------------------------------
// Follow-up Configuration
// -----------------------------------------------------------
export const FOLLOWUP_CONFIG = {
  days: [1, 3, 7, 12] as const, // Day 12 = final attempt
  discountDay: 7,
  discountPercent: 5,
  discountAppliesTo: 'all_services' as const,
  afterFinalAttempt: 'discard' as const,
};

// -----------------------------------------------------------
// Discount Code Format
// -----------------------------------------------------------
export const DISCOUNT_CODE_PREFIX = 'SPLASH5';
