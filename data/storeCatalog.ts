import { f1Products, teamColors } from '../f1Data';
import { ShirtColor, ShirtSize } from '../types';

export interface CatalogItem {
  id: string;
  name: string;
  team: string;
  category: 'f1' | 'personalizado';
  priceCop: number;
  sizes: string[];
  colorsSummary: string;
  image: string;
  description: string;
  route: string;
  madeToOrder: boolean;
  customizationIncluded: boolean;
}

/**
 * Datos comerciales reales extraídos del proyecto Q'Parche.
 * Edita este bloque para completar o actualizar información comercial.
 */
export const STORE_CONFIG = {
  brandName: "Q'Parche",
  city: 'Barranquilla, Colombia',
  instagramHandle: '@qparche.f1',
  instagramUrl: 'https://www.instagram.com/qparche.f1',
  whatsappNumber: '573004945790', // Único número comercial existente en el proyecto
  currency: 'COP',
  availableSizes: Object.values(ShirtSize), // S, M, L, XL, XXL
  customBaseColors: Object.values(ShirtColor), // Blanco, Negro, Amarillo, Rojo, Azul, Verde, Naranja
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
    'Según secciones del sitio: reserva del 50% para iniciar confección y 50% contra entrega en F1/personalizados (en Información se indica 100% anticipado para catálogo). Confirmar condición exacta con el vendedor.',
  warranty:
    'Sin devoluciones en prendas personalizadas; garantía de cambio por defectos de confección o sublimado avisando dentro de los 3 días siguientes a la entrega.',

  /**
   * Estructura editable para datos que NO existen actualmente en el proyecto.
   * Completa estos campos si deseas que el asistente los informe con exactitud.
   */
  pendingSellerDetails: {
    sizeChartCm: null as Record<string, { chestCm: number; lengthCm: number }> | null,
    fabricCompositionAndGrams: null as string | null,
    wholesaleOrComboDiscounts: null as string | null,
    businessHours: null as string | null,
    pickupAddress: null as string | null,
    contactEmail: null as string | null,
  },
} as const;

export const F1_CATALOG_ITEMS: CatalogItem[] = f1Products.map((product) => {
  const teamInfo = teamColors[product.id];
  const cleanName = product.name.trim();
  const teamName = teamInfo?.name || cleanName.replace(/^F1\s+/i, '');

  return {
    id: product.id,
    name: cleanName,
    team: teamName,
    category: 'f1',
    priceCop: product.price,
    sizes: Object.values(ShirtSize),
    colorsSummary: teamInfo
      ? `Colores escudería (${teamInfo.primary} / ${teamInfo.secondary})`
      : 'Full color sublimación',
    image: product.image,
    description: product.description || 'Sublimación full color. Nombre y número incluidos. Hecha a pedido.',
    route: '/f1',
    madeToOrder: true,
    customizationIncluded: true,
  };
});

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
  route: '/crear',
  madeToOrder: true,
  customizationIncluded: true,
};

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...F1_CATALOG_ITEMS,
  CUSTOM_DESIGN_ITEM,
];

export const CATALOG_BY_ID: Record<string, CatalogItem> = Object.fromEntries(
  ALL_CATALOG_ITEMS.map((item) => [item.id, item])
);
