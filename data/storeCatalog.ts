import { ShirtColor, ShirtSize } from '../types';
import {
  BUZO_STORE_PRODUCTS,
  F1_STORE_PRODUCTS,
  POLO_STORE_PRODUCTS,
  WA_NUMBER,
} from './collectionsData';

export interface CatalogItem {
  id: string;
  name: string;
  team: string;
  category: 'f1' | 'personalizado' | 'buzos' | 'polos';
  priceCop: number;
  sizes: string[];
  colorsSummary: string;
  image: string;
  description: string;
  route: string;
  madeToOrder: boolean;
  customizationIncluded: boolean;
}

export const STORE_CONFIG = {
  brandName: "Q'Parche",
  brandConcept: 'Motorsport & Sportswear',
  city: 'Barranquilla, Colombia',
  instagramHandle: '@qparche.f1',
  instagramUrl: 'https://www.instagram.com/qparche.f1',
  whatsappNumber: WA_NUMBER,
  currency: 'COP',
  availableSizes: Object.values(ShirtSize),
  customBaseColors: Object.values(ShirtColor),
  shipping: {
    localFreeAreas: 'Barranquilla y Soledad (envío incluido / gratis)',
    nationalCarrier: 'Interrapidísimo (resto de Colombia)',
    nationalShippingEstimateCop: '$10.000 - $15.000 COP (flete contra entrega)',
  },
  productionTimes: {
    f1Catalog: '2 a 3 días hábiles (confección bajo pedido, sin inventario guardado)',
    customDesign: '3 a 5 días hábiles (confección bajo pedido)',
  },
  paymentMethods: ['Nequi', 'Daviplata', 'Bancolombia'],
  paymentTerms:
    'Reserva del 50% para iniciar confección y 50% restante contra entrega en Barranquilla/Soledad o antes del despacho nacional.',
  warranty:
    'Sin cambios por talla o diseño en prendas confeccionadas bajo pedido; garantía por defectos de confección o estampado reportando dentro de los primeros 3 días tras la entrega.',
  pendingSellerDetails: {
    sizeChartCm: null as Record<string, { chestCm: number; lengthCm: number }> | null,
    fabricCompositionAndGrams: null as string | null,
    wholesaleOrComboDiscounts: null as string | null,
    businessHours: null as string | null,
    pickupAddress: null as string | null,
    contactEmail: null as string | null,
  },
} as const;

export const F1_CATALOG_ITEMS: CatalogItem[] = F1_STORE_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.name,
  team: product.team,
  category: 'f1',
  priceCop: product.price,
  sizes: Object.values(ShirtSize),
  colorsSummary: `Colores escudería (${product.accentColor} / ${product.secondaryColor})`,
  image: product.image,
  description: product.description,
  route: product.route,
  madeToOrder: true,
  customizationIncluded: true,
}));

export const BUZO_CATALOG_ITEMS: CatalogItem[] = BUZO_STORE_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.name,
  team: product.team,
  category: 'buzos',
  priceCop: product.price,
  sizes: Object.values(ShirtSize),
  colorsSummary: `Buzo Deportivo ($84.900) / Buzo Burda ($99.900) · ${product.team}`,
  image: product.image,
  description: product.description,
  route: product.route,
  madeToOrder: true,
  customizationIncluded: false,
}));

export const POLO_CATALOG_ITEMS: CatalogItem[] = POLO_STORE_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.name,
  team: product.team,
  category: 'polos',
  priceCop: product.price,
  sizes: Object.values(ShirtSize),
  colorsSummary: `Polo Polux único ($74.900) · ${product.team}`,
  image: product.image,
  description: product.description,
  route: product.route,
  madeToOrder: true,
  customizationIncluded: false,
}));

export const CUSTOM_DESIGN_ITEM: CatalogItem = {
  id: 'custom-design',
  name: 'Diseño Personalizado (Sube tu Diseño)',
  team: 'Diseño propio / libre',
  category: 'personalizado',
  priceCop: 75000,
  sizes: Object.values(ShirtSize),
  colorsSummary: `Colores base disponibles: ${Object.values(ShirtColor).join(', ')}`,
  image: '/images/mockup_red_black.jpg',
  description:
    'Camiseta personalizada con tu propia imagen o idea. Hecha a pedido en 3 a 5 días hábiles.',
  route: '/personaliza',
  madeToOrder: true,
  customizationIncluded: true,
};

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...F1_CATALOG_ITEMS,
  ...BUZO_CATALOG_ITEMS,
  ...POLO_CATALOG_ITEMS,
  CUSTOM_DESIGN_ITEM,
];

export const CATALOG_BY_ID: Record<string, CatalogItem> = Object.fromEntries(
  ALL_CATALOG_ITEMS.map((item) => [item.id, item])
);
