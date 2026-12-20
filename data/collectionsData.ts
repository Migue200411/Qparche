import { f1Products, teamColors } from '../f1Data';
import { GarmentOption, StoreProduct } from '../types';

export const WA_NUMBER = '573004945790';

export const BUZO_MODALITIES: GarmentOption[] = [
  {
    id: 'deportivo',
    label: 'Buzo deportivo',
    garmentTypeName: 'Buzo deportivo',
    price: 84900,
    subtitle: 'Cuello redondo sin capucha · Silueta deportiva',
  },
  {
    id: 'burda',
    label: 'Buzo Burda',
    garmentTypeName: 'Buzo Burda',
    price: 99900,
    subtitle: 'Cuello redondo sin capucha · Confección tipo Burda',
  },
];

export const POLO_POLUX_PRICE = 74900;

export const FIVE_LAUNCH_TEAMS = [
  {
    key: 'ferrari',
    name: 'Ferrari',
    displayName: 'Scuderia Ferrari',
    accentColor: '#E10600',
    secondaryColor: '#111111',
  },
  {
    key: 'mercedes',
    name: 'Mercedes',
    displayName: 'Mercedes AMG',
    accentColor: '#00D2BE',
    secondaryColor: '#111111',
  },
  {
    key: 'mclaren',
    name: 'McLaren',
    displayName: 'McLaren Racing',
    accentColor: '#FF8000',
    secondaryColor: '#111111',
  },
  {
    key: 'redbull',
    name: 'Red Bull',
    displayName: 'Red Bull Racing',
    accentColor: '#1E3A8A',
    secondaryColor: '#E10600',
  },
  {
    key: 'cadillac',
    name: 'Cadillac',
    displayName: 'Cadillac Formula 1',
    accentColor: '#D4AF37',
    secondaryColor: '#111111',
  },
] as const;

export const F1_STORE_PRODUCTS: StoreProduct[] = f1Products.map((p) => {
  const tc = teamColors[p.id];
  const cleanName = p.name.trim();
  const teamLabel = tc?.name || cleanName.replace(/^F1\s+/i, '');
  const teamKey =
    p.id === 'f4' || p.id === 'f14'
      ? 'ferrari'
      : p.id === 'f6' || p.id === 'f13'
      ? 'mercedes'
      : p.id === 'f5'
      ? 'mclaren'
      : p.id === 'f7' || p.id === 'f16'
      ? 'redbull'
      : p.id === 'f11' || p.id === 'f15'
      ? 'cadillac'
      : p.id;

  return {
    id: p.id,
    slug: p.id,
    name: cleanName,
    team: teamLabel,
    teamKey,
    collection: 'camisetas',
    garmentTypeLabel: 'Camiseta F1',
    price: p.price,
    accentColor: tc?.primary || '#E10600',
    secondaryColor: tc?.secondary || '#111111',
    image: p.image,
    gallery: p.gallery || [{ src: p.image, label: 'Vista principal' }],
    customizableNameNumber: true,
    description:
      p.description ||
      'Camiseta Motorsport inspirada en Fórmula 1. Sublimación full color, personalización de nombre y número incluida. Confección bajo pedido en tallas S–XXL.',
    shortNote: 'Nombre y dorsal incluidos · Pago 50/50',
    badge:
      p.id === 'f15'
        ? 'Drop Gold'
        : p.id === 'f13'
        ? 'White Edition'
        : p.id === 'f14'
        ? '2026 HP'
        : p.id === 'f16'
        ? 'Blue Edition'
        : p.id === 'f7'
        ? 'Favorita'
        : undefined,
    route: `/producto/${p.id}`,
  };
});

export const COMMERCIAL_TRUST_CONFIG = {
  headline: "Q'Parche, una comunidad en movimiento.",
  pillars: [
    'Diseños inspirados en Motorsport',
    'Prendas bajo pedido',
    'Atención por WhatsApp',
  ],
  salesMilestone: {
    confirmedByAdmin: true,
    confirmedSalesCount: 80,
    label: 'Más de 80 camisetas vendidas',
  },
} as const;

export const BUZO_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'buzo-ferrari',
    slug: 'buzo-ferrari',
    name: 'Buzo Ferrari Motorsport',
    team: 'Ferrari',
    teamKey: 'ferrari',
    collection: 'buzos',
    garmentTypeLabel: 'Buzo deportivo / Buzo Burda',
    price: 84900,
    options: BUZO_MODALITIES,
    accentColor: '#E10600',
    secondaryColor: '#FFFFFF',
    image: '/images/collections/buzo-ferrari-modelo.jpg?v=2',
    gallery: [
      { src: '/images/collections/buzo-ferrari-modelo.jpg?v=2', label: 'Modelo frente' },
      { src: '/images/collections/buzo-ferrari-espalda.jpg?v=2', label: 'Modelo espalda' },
      { src: '/images/collections/buzo-ferrari.jpg?v=2', label: 'Buzo solo' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo rojo cuello redondo sin capucha inspirado en Scuderia Ferrari con puños blancos. Elige entre Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP), tallas S–XXL. Capucha opcional con costo adicional.',
    shortNote: 'Sin capucha · Capucha opcional con costo adicional',
    badge: 'Escudería Ferrari',
    route: '/producto/buzo-ferrari',
  },
  {
    id: 'buzo-mercedes',
    slug: 'buzo-mercedes',
    name: 'Buzo Mercedes AMG',
    team: 'Mercedes',
    teamKey: 'mercedes',
    collection: 'buzos',
    garmentTypeLabel: 'Buzo deportivo / Buzo Burda',
    price: 84900,
    options: BUZO_MODALITIES,
    accentColor: '#00D2BE',
    secondaryColor: '#111111',
    image: '/images/collections/buzo-mercedes-modelo.jpg?v=2',
    gallery: [
      { src: '/images/collections/buzo-mercedes-modelo.jpg?v=2', label: 'Modelo frente' },
      { src: '/images/collections/buzo-mercedes-espalda.jpg?v=2', label: 'Modelo espalda' },
      { src: '/images/collections/buzo-mercedes.jpg?v=2', label: 'Buzo solo' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo negro cuello redondo sin capucha inspirado en Mercedes AMG con franjas blancas y vivos turquesa. Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP), tallas S–XXL. Capucha opcional con costo adicional.',
    shortNote: 'Sin capucha · Capucha opcional con costo adicional',
    badge: 'Escudería Mercedes',
    route: '/producto/buzo-mercedes',
  },
  {
    id: 'buzo-mclaren',
    slug: 'buzo-mclaren',
    name: 'Buzo McLaren Papaya',
    team: 'McLaren',
    teamKey: 'mclaren',
    collection: 'buzos',
    garmentTypeLabel: 'Buzo deportivo / Buzo Burda',
    price: 84900,
    options: BUZO_MODALITIES,
    accentColor: '#FF8000',
    secondaryColor: '#111111',
    image: '/images/collections/buzo-mclaren-modelo.jpg?v=3',
    gallery: [
      { src: '/images/collections/buzo-mclaren-modelo.jpg?v=3', label: 'Modelo frente' },
      { src: '/images/collections/buzo-mclaren-espalda.jpg?v=2', label: 'Modelo espalda' },
      { src: '/images/collections/buzo-mclaren.jpg?v=2', label: 'Buzo solo' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo bicolor cuello redondo sin capucha en naranja papaya y carbón inspirado en McLaren Racing. Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP), tallas S–XXL. Capucha opcional con costo adicional.',
    shortNote: 'Sin capucha · Capucha opcional con costo adicional',
    badge: 'Escudería McLaren',
    route: '/producto/buzo-mclaren',
  },
  {
    id: 'buzo-redbull',
    slug: 'buzo-redbull',
    name: 'Buzo Red Bull Racing',
    team: 'Red Bull',
    teamKey: 'redbull',
    collection: 'buzos',
    garmentTypeLabel: 'Buzo deportivo / Buzo Burda',
    price: 84900,
    options: BUZO_MODALITIES,
    accentColor: '#1E3A8A',
    secondaryColor: '#E10600',
    image: '/images/collections/buzo-redbull-modelo.jpg?v=3',
    gallery: [
      { src: '/images/collections/buzo-redbull-modelo.jpg?v=3', label: 'Modelo frente' },
      { src: '/images/collections/buzo-redbull-espalda.jpg?v=3', label: 'Modelo espalda' },
      { src: '/images/collections/buzo-redbull.jpg?v=2', label: 'Buzo solo' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo azul oscuro cuello redondo sin capucha con franjas rojas inspirado en Red Bull Racing. Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP), tallas S–XXL. Capucha opcional con costo adicional.',
    shortNote: 'Sin capucha · Capucha opcional con costo adicional',
    badge: 'Escudería Red Bull',
    route: '/producto/buzo-redbull',
  },
  {
    id: 'buzo-cadillac',
    slug: 'buzo-cadillac',
    name: 'Buzo Cadillac Gold Edition',
    team: 'Cadillac',
    teamKey: 'cadillac',
    collection: 'buzos',
    garmentTypeLabel: 'Buzo deportivo / Buzo Burda',
    price: 84900,
    options: BUZO_MODALITIES,
    accentColor: '#D4AF37',
    secondaryColor: '#111111',
    image: '/images/collections/buzo-cadillac-modelo.jpg?v=3',
    gallery: [
      { src: '/images/collections/buzo-cadillac-modelo.jpg?v=3', label: 'Modelo frente' },
      { src: '/images/collections/buzo-cadillac-espalda.jpg?v=3', label: 'Modelo espalda' },
      { src: '/images/collections/buzo-cadillac.jpg?v=3', label: 'Buzo solo' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo negro cuello redondo sin capucha con detalles dorados inspirado en Cadillac Formula 1 Team. Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP), tallas S–XXL. Capucha opcional con costo adicional.',
    shortNote: 'Sin capucha · Capucha opcional con costo adicional',
    badge: 'Cadillac Gold',
    route: '/producto/buzo-cadillac',
  },
];

export const POLO_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'polo-ferrari',
    slug: 'polo-ferrari',
    name: 'Polo Polux Ferrari',
    team: 'Ferrari',
    teamKey: 'ferrari',
    collection: 'polos',
    garmentTypeLabel: 'Polo Polux',
    price: POLO_POLUX_PRICE,
    accentColor: '#E10600',
    secondaryColor: '#FFFFFF',
    image: '/images/collections/polo-ferrari-modelo.jpg',
    gallery: [
      { src: '/images/collections/polo-ferrari-modelo.jpg', label: 'Modelo frente' },
      { src: '/images/collections/polo-ferrari-espalda.jpg', label: 'Modelo espalda' },
      { src: '/images/collections/polo-ferrari.jpg?v=2', label: 'Polo sola' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux roja de cuello clásico con botonadura frontal y puños blancos inspirada en Scuderia Ferrari. Confección bajo pedido en tallas S–XXL por $74.900 COP.',
    shortNote: 'Polo Polux · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-ferrari',
  },
  {
    id: 'polo-mercedes',
    slug: 'polo-mercedes',
    name: 'Polo Polux Mercedes',
    team: 'Mercedes',
    teamKey: 'mercedes',
    collection: 'polos',
    garmentTypeLabel: 'Polo Polux',
    price: POLO_POLUX_PRICE,
    accentColor: '#00D2BE',
    secondaryColor: '#111111',
    image: '/images/collections/polo-mercedes-modelo.jpg',
    gallery: [
      { src: '/images/collections/polo-mercedes-modelo.jpg', label: 'Modelo frente' },
      { src: '/images/collections/polo-mercedes-espalda.jpg', label: 'Modelo espalda' },
      { src: '/images/collections/polo-mercedes.jpg?v=2', label: 'Polo sola' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux negra con franjas blancas, cuello con vivos turquesa y botonadura inspirada en Mercedes AMG. Confección bajo pedido en tallas S–XXL por $74.900 COP.',
    shortNote: 'Polo Polux · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-mercedes',
  },
  {
    id: 'polo-mclaren',
    slug: 'polo-mclaren',
    name: 'Polo Polux McLaren',
    team: 'McLaren',
    teamKey: 'mclaren',
    collection: 'polos',
    garmentTypeLabel: 'Polo Polux',
    price: POLO_POLUX_PRICE,
    accentColor: '#FF8000',
    secondaryColor: '#111111',
    image: '/images/collections/polo-mclaren-modelo.jpg',
    gallery: [
      { src: '/images/collections/polo-mclaren-modelo.jpg', label: 'Modelo frente' },
      { src: '/images/collections/polo-mclaren-espalda.jpg', label: 'Modelo espalda' },
      { src: '/images/collections/polo-mclaren.jpg?v=2', label: 'Polo sola' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux bicolor en papaya y carbón con cuello y botonadura clásica inspirada en McLaren Racing. Tallas S–XXL por $74.900 COP.',
    shortNote: 'Polo Polux · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-mclaren',
  },
  {
    id: 'polo-redbull',
    slug: 'polo-redbull',
    name: 'Polo Polux Red Bull',
    team: 'Red Bull',
    teamKey: 'redbull',
    collection: 'polos',
    garmentTypeLabel: 'Polo Polux',
    price: POLO_POLUX_PRICE,
    accentColor: '#1E3A8A',
    secondaryColor: '#E10600',
    image: '/images/collections/polo-redbull-modelo.jpg?v=2',
    gallery: [
      { src: '/images/collections/polo-redbull-modelo.jpg?v=2', label: 'Modelo frente' },
      { src: '/images/collections/polo-redbull-espalda.jpg', label: 'Modelo espalda' },
      { src: '/images/collections/polo-redbull.jpg', label: 'Polo sola' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux azul oscura con franjas rojas, cuello estructurado y botonadura inspirada en Red Bull Racing. Precio único $74.900 COP, tallas S–XXL.',
    shortNote: 'Polo Polux · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-redbull',
  },
  {
    id: 'polo-cadillac',
    slug: 'polo-cadillac',
    name: 'Polo Polux Cadillac',
    team: 'Cadillac',
    teamKey: 'cadillac',
    collection: 'polos',
    garmentTypeLabel: 'Polo Polux',
    price: POLO_POLUX_PRICE,
    accentColor: '#D4AF37',
    secondaryColor: '#111111',
    image: '/images/collections/polo-cadillac-modelo.jpg',
    gallery: [
      { src: '/images/collections/polo-cadillac-modelo.jpg', label: 'Modelo frente' },
      { src: '/images/collections/polo-cadillac-espalda.jpg', label: 'Modelo espalda' },
      { src: '/images/collections/polo-cadillac.jpg?v=2', label: 'Polo sola' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux negra con vivos dorados en cuello y mangas y emblema Cadillac Formula 1 Team. Sin dorsal ni nombre personal, $74.900 COP, tallas S–XXL.',
    shortNote: 'Polo Polux · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-cadillac',
  },
];

export const ALL_STORE_PRODUCTS: StoreProduct[] = [
  ...F1_STORE_PRODUCTS,
  ...BUZO_STORE_PRODUCTS,
  ...POLO_STORE_PRODUCTS,
];

export const STORE_PRODUCT_BY_ID: Record<string, StoreProduct> = Object.fromEntries(
  ALL_STORE_PRODUCTS.map((item) => [item.id, item])
);

export function buildWhatsappOrderUrl(params: {
  productName: string;
  team: string;
  garmentType: string;
  size: string;
  priceCop: number;
  customName?: string;
  customNumber?: string;
  extraNotes?: string;
}): string {
  const lines = [
    "Hola Q'Parche, quiero hacer un pedido:",
    '',
    `Producto: ${params.productName}`,
    `Escudería: ${params.team}`,
    `Tipo de prenda: ${params.garmentType}`,
    `Talla: ${params.size}`,
    `Precio: $${params.priceCop.toLocaleString('es-CO')} COP`,
  ];

  const cleanName = params.customName?.trim();
  const cleanNum = params.customNumber?.trim();
  if (cleanName || cleanNum) {
    lines.push(
      `Personalización espalda: ${[cleanName ? `Nombre: ${cleanName}` : '', cleanNum ? `Número: #${cleanNum}` : ''].filter(Boolean).join(' · ')}`
    );
  } else if (params.garmentType.toLowerCase().includes('camiseta f1')) {
    lines.push('Personalización (nombre y número): Por confirmar');
  }

  if (params.extraNotes?.trim()) {
    lines.push(`Notas: ${params.extraNotes.trim()}`);
  }

  lines.push('Condición de pedido: Reserva 50% anticipo · 50% contra entrega');

  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
