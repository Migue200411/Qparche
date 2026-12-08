import { f1Products, teamColors } from '../f1Data';
import { GarmentOption, StoreProduct } from '../types';

export const WA_NUMBER = '573004945790';

export const BUZO_MODALITIES: GarmentOption[] = [
  {
    id: 'deportivo',
    label: 'Buzo deportivo',
    garmentTypeName: 'Buzo deportivo',
    price: 84900,
    subtitle: 'Silueta deportiva · Sublimación full color',
  },
  {
    id: 'burda',
    label: 'Buzo Burda',
    garmentTypeName: 'Buzo Burda',
    price: 99900,
    subtitle: 'Confección tipo Burda · Acabado estructurado',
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
      : p.id === 'f7'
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
        : p.id === 'f7'
        ? 'Favorita'
        : undefined,
    route: `/producto/${p.id}`,
  };
});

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
    image: '/images/collections/buzo-ferrari.jpg',
    gallery: [
      { src: '/images/collections/buzo-ferrari.jpg', label: 'Visualización conceptual Buzo' },
      { src: '/images/f1/ferrari-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/ferrari-trasera.jpg', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: true,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo inspirado en la estética roja de Ferrari. Disponible bajo pedido en versión Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP) en tallas S–XXL.',
    shortNote: 'Deportivo $84.900 · Burda $99.900',
    badge: 'Escudería Ferrari',
    route: '/producto/buzo-ferrari',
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
    image: '/images/collections/buzo-redbull.jpg',
    gallery: [
      { src: '/images/collections/buzo-redbull.jpg', label: 'Visualización conceptual Buzo' },
      { src: '/images/f1/redbull-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/redbull-trasera.png', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: true,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo en azul oscuro con franjas rojas inspirado en Red Bull Racing. Elige entre Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP), tallas S–XXL.',
    shortNote: 'Deportivo $84.900 · Burda $99.900',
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
    image: '/images/collections/buzo-cadillac.jpg',
    gallery: [
      { src: '/images/collections/buzo-cadillac.jpg', label: 'Visualización conceptual Buzo' },
      { src: '/images/f1/cadillac-gold-frontal.png', label: 'Arte Gold de referencia' },
      { src: '/images/f1/cadillac-gold-trasera.jpg', label: 'Arte Gold espalda' },
      { src: '/images/f1/cadillac-frontal.jpg', label: 'Arte clásico de referencia' },
    ],
    hasConceptualVisual: true,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Buzo negro con detalles dorados inspirado en Cadillac Formula 1 Team. Disponible en Buzo deportivo ($84.900 COP) y Buzo Burda ($99.900 COP), tallas S–XXL.',
    shortNote: 'Deportivo $84.900 · Burda $99.900',
    badge: 'Cadillac Gold',
    route: '/producto/buzo-cadillac',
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
    image: '/images/f1/mercedes-frontal.jpg',
    gallery: [
      { src: '/images/f1/mercedes-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/mercedes-trasera.jpg', label: 'Arte de referencia trasera' },
      { src: '/images/f1/mercedes-blanca-frontal.jpg', label: 'Referencia edición blanca' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: true,
    customizableNameNumber: false,
    description:
      'Buzo bajo pedido con gráfica Mercedes AMG (mostramos el arte de referencia mientras cargamos fotografía del buzo terminado). Elige Buzo deportivo ($84.900 COP) o Buzo Burda ($99.900 COP).',
    shortNote: 'Arte de referencia · Deportivo $84.900 / Burda $99.900',
    badge: 'Diseño de referencia',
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
    image: '/images/f1/mclaren-frontal.jpg',
    gallery: [
      { src: '/images/f1/mclaren-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/mclaren-trasera.jpg', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: true,
    customizableNameNumber: false,
    description:
      'Buzo bajo pedido con gráfica McLaren naranja papaya y grafito (mostramos el arte de referencia mientras cargamos fotografía real de la prenda). Deportivo ($84.900 COP) o Burda ($99.900 COP).',
    shortNote: 'Arte de referencia · Deportivo $84.900 / Burda $99.900',
    badge: 'Diseño de referencia',
    route: '/producto/buzo-mclaren',
  },
];

export const POLO_STORE_PRODUCTS: StoreProduct[] = [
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
    image: '/images/collections/polo-mercedes.jpg',
    gallery: [
      { src: '/images/collections/polo-mercedes.jpg', label: 'Visualización conceptual Polo Polux' },
      { src: '/images/f1/mercedes-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/mercedes-trasera.jpg', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: true,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux de cuello clásico con acentos inspirados en Mercedes AMG. Confección bajo pedido en tallas S–XXL por $74.900 COP.',
    shortNote: 'Polo Polux único · $74.900 COP',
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
    image: '/images/collections/polo-mclaren.jpg',
    gallery: [
      { src: '/images/collections/polo-mclaren.jpg', label: 'Visualización conceptual Polo Polux' },
      { src: '/images/f1/mclaren-frontal.jpg', label: 'Arte de referencia frontal' },
      { src: '/images/f1/mclaren-trasera.jpg', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: true,
    isReferenceArtOnly: false,
    customizableNameNumber: false,
    description:
      'Polo Polux bicolor en papaya y carbón inspirada en McLaren Racing. Confección bajo pedido en tallas S–XXL por $74.900 COP.',
    shortNote: 'Polo Polux único · $74.900 COP',
    badge: 'Polo Polux',
    route: '/producto/polo-mclaren',
  },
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
    image: '/images/f1/ferrari-frontal.jpg',
    gallery: [
      { src: '/images/f1/ferrari-frontal.jpg', label: 'Arte de referencia Ferrari' },
      { src: '/images/f1/ferrari-hp-frontal.jpg', label: 'Referencia edición HP' },
      { src: '/images/f1/ferrari-trasera.jpg', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: true,
    customizableNameNumber: false,
    description:
      'Polo Polux con estética Ferrari bajo pedido (mostramos el diseño de referencia mientras cargamos fotografía de la prenda base). Precio único $74.900 COP, tallas S–XXL.',
    shortNote: 'Arte de referencia · Polo Polux $74.900',
    badge: 'Diseño de referencia',
    route: '/producto/polo-ferrari',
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
    image: '/images/f1/redbull-frontal.jpg',
    gallery: [
      { src: '/images/f1/redbull-frontal.jpg', label: 'Arte de referencia Red Bull' },
      { src: '/images/f1/redbull-trasera.png', label: 'Arte de referencia trasera' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: true,
    customizableNameNumber: false,
    description:
      'Polo Polux con paleta azul y rojo inspirada en Red Bull Racing (mostramos diseño de referencia mientras cargamos foto real de la prenda). Precio único $74.900 COP, tallas S–XXL.',
    shortNote: 'Arte de referencia · Polo Polux $74.900',
    badge: 'Diseño de referencia',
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
    image: '/images/f1/cadillac-gold-frontal.png',
    gallery: [
      { src: '/images/f1/cadillac-gold-frontal.png', label: 'Arte Gold de referencia Cadillac' },
      { src: '/images/f1/cadillac-frontal.jpg', label: 'Arte clásico de referencia' },
      { src: '/images/f1/cadillac-gold-trasera.jpg', label: 'Arte Gold espalda' },
    ],
    hasConceptualVisual: false,
    isReferenceArtOnly: true,
    customizableNameNumber: false,
    description:
      'Polo Polux inspirada en Cadillac Formula 1 con detalles en negro y dorado o clásico (mostramos diseño de referencia mientras cargamos foto real de la polo). $74.900 COP, tallas S–XXL.',
    shortNote: 'Arte de referencia · Polo Polux $74.900',
    badge: 'Diseño de referencia',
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
