import { Product, GalleryImage } from './types';

export const teamColors: Record<string, { name: string; primary: string; secondary: string; bgFrom: string; bgTo: string; glowColor: string }> = {
    f1: { name: 'Haas', primary: '#E82C2C', secondary: '#ffffff', bgFrom: '#1c0505', bgTo: '#3b0d0d', glowColor: 'rgba(232,44,44,0.15)' },
    f2: { name: 'Alpine', primary: '#0090FF', secondary: '#FF69B4', bgFrom: '#0c1e3a', bgTo: '#1e3a5f', glowColor: 'rgba(0,144,255,0.15)' },
    f3: { name: 'Aston Martin', primary: '#006F62', secondary: '#c8ff00', bgFrom: '#021a16', bgTo: '#0a3d34', glowColor: 'rgba(0,111,98,0.15)' },
    f4: { name: 'Ferrari', primary: '#dc2626', secondary: '#000000', bgFrom: '#1c0505', bgTo: '#450a0a', glowColor: 'rgba(220,38,38,0.15)' },
    f5: { name: 'McLaren', primary: '#FF8000', secondary: '#000000', bgFrom: '#1a0f00', bgTo: '#431407', glowColor: 'rgba(255,128,0,0.15)' },
    f6: { name: 'Mercedes', primary: '#00D2BE', secondary: '#6B7280', bgFrom: '#021a17', bgTo: '#0f2d28', glowColor: 'rgba(0,210,190,0.15)' },
    f7: { name: 'Red Bull', primary: '#1E3A8A', secondary: '#dc2626', bgFrom: '#0a1628', bgTo: '#1e3a5f', glowColor: 'rgba(30,58,138,0.15)' },
    f8: { name: 'Stake', primary: '#52E252', secondary: '#000000', bgFrom: '#021a05', bgTo: '#0a3d12', glowColor: 'rgba(82,226,82,0.15)' },
    f9: { name: 'Williams', primary: '#005AFF', secondary: '#00A0DE', bgFrom: '#000d26', bgTo: '#0a2d5f', glowColor: 'rgba(0,90,255,0.15)' },
    f10: { name: 'Audi', primary: '#E10600', secondary: '#ffffff', bgFrom: '#1c0404', bgTo: '#3b0a0a', glowColor: 'rgba(225,6,0,0.15)' },
    f11: { name: 'Cadillac', primary: '#000000', secondary: '#da291c', bgFrom: '#000000', bgTo: '#1a1a1a', glowColor: 'rgba(218,41,28,0.15)' },
    f12: { name: 'Renault 2004', primary: '#0090FF', secondary: '#FFD700', bgFrom: '#0c1e3a', bgTo: '#1e3a5f', glowColor: 'rgba(0,144,255,0.15)' },
    f13: { name: 'Mercedes Blanca', primary: '#00D2BE', secondary: '#ffffff', bgFrom: '#021f1c', bgTo: '#0c3831', glowColor: 'rgba(0,210,190,0.2)' },
    f14: { name: 'Ferrari HP', primary: '#dc2626', secondary: '#ffffff', bgFrom: '#1c0505', bgTo: '#450a0a', glowColor: 'rgba(220,38,38,0.18)' },
    f15: { name: 'Cadillac Gold', primary: '#D4AF37', secondary: '#000000', bgFrom: '#141108', bgTo: '#2e250f', glowColor: 'rgba(212,175,55,0.25)' },
    f16: { name: 'Red Bull Azul', primary: '#0047AB', secondary: '#0B132B', bgFrom: '#050b1c', bgTo: '#0e2a5c', glowColor: 'rgba(0,71,171,0.22)' },
};

const APPROVED_F1_MODEL_SLUGS = new Set([
    'haas',
    'ferrari',
    'mclaren',
    'mercedes',
    'redbull',
    'cadillac',
    'mercedes-blanca',
    'ferrari-hp',
    'cadillac-gold',
    'audi',
    'aston-martin',
    'alpine',
    'williams',
    'stake',
    'renault-2004',
    'redbull-azul',
]);

const F1_IMAGE_VERSIONS: Record<string, { frontal: string; trasera: string }> = {
    'cadillac-gold': { frontal: '?v=2', trasera: '?v=2' },
    'ferrari-hp': { frontal: '?v=2', trasera: '?v=2' },
    redbull: { frontal: '?v=2', trasera: '?v=2' },
    'mercedes-blanca': { frontal: '?v=2', trasera: '?v=2' },
    ferrari: { frontal: '?v=3', trasera: '?v=4' },
    mercedes: { frontal: '?v=2', trasera: '?v=2' },
    mclaren: { frontal: '?v=2', trasera: '?v=2' },
    cadillac: { frontal: '?v=2', trasera: '?v=3' },
    audi: { frontal: '?v=3', trasera: '?v=3' },
    'aston-martin': { frontal: '?v=2', trasera: '?v=2' },
    alpine: { frontal: '?v=2', trasera: '?v=2' },
    williams: { frontal: '?v=2', trasera: '?v=2' },
    stake: { frontal: '?v=2', trasera: '?v=2' },
    'renault-2004': { frontal: '?v=2', trasera: '?v=2' },
    'redbull-azul': { frontal: '?v=2', trasera: '' },
};

export const f1Gallery = (teamSlug: string, productImage: string): GalleryImage[] => {
    const ext = (slug: string, side: 'frontal' | 'trasera') => {
        if (slug === 'redbull-2026' && side === 'trasera') return 'png';
        return 'jpg';
    };
    const versions = F1_IMAGE_VERSIONS[teamSlug] || { frontal: '', trasera: '' };
    const frontalSrc = `/images/f1/${teamSlug}-frontal.${ext(teamSlug, 'frontal')}${versions.frontal}`;
    const traseraSrc = `/images/f1/${teamSlug}-trasera.${ext(teamSlug, 'trasera')}${versions.trasera}`;

    if (APPROVED_F1_MODEL_SLUGS.has(teamSlug)) {
        return [
            { src: frontalSrc, label: 'Modelo frente' },
            { src: traseraSrc, label: 'Modelo espalda' },
            { src: productImage, label: 'Producto individual' },
        ];
    }

    return [
        { src: productImage, label: 'Producto individual' },
        { src: frontalSrc, label: 'Modelo frente' },
        { src: traseraSrc, label: 'Modelo espalda' },
    ];
};

export const f1Products: Product[] = [
    { id: 'f1', category: 'deportiva', name: 'F1 Haas', price: 70000, image: '/images/f1/haas-frontal.jpg', gallery: f1Gallery('haas', '/images/f1_haas_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f2', category: 'deportiva', name: 'F1 Alpine', price: 70000, image: '/images/f1/alpine-frontal.jpg?v=2', gallery: f1Gallery('alpine', '/images/f1_alpine_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f3', category: 'deportiva', name: 'F1 Aston Martin', price: 70000, image: '/images/f1/aston-martin-frontal.jpg?v=2', gallery: f1Gallery('aston-martin', '/images/f1_aston_martin_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f4', category: 'deportiva', name: 'F1 Ferrari', price: 70000, image: '/images/f1/ferrari-frontal.jpg?v=3', gallery: f1Gallery('ferrari', '/images/f1_ferrari_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f5', category: 'deportiva', name: 'F1 McLaren', price: 70000, image: '/images/f1/mclaren-frontal.jpg?v=2', gallery: f1Gallery('mclaren', '/images/f1_mclaren_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f6', category: 'deportiva', name: 'F1 Mercedes', price: 70000, image: '/images/f1/mercedes-frontal.jpg?v=2', gallery: f1Gallery('mercedes', '/images/Mercedes.jpeg'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f7', category: 'deportiva', name: 'F1 Red Bull ', price: 70000, image: '/images/f1/redbull-frontal.jpg?v=2', gallery: f1Gallery('redbull', '/images/Red Bull.jpeg'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f8', category: 'deportiva', name: 'F1 Stake', price: 70000, image: '/images/f1/stake-frontal.jpg?v=2', gallery: f1Gallery('stake', '/images/f1_stake_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f9', category: 'deportiva', name: 'F1 Williams', price: 70000, image: '/images/f1/williams-frontal.jpg?v=2', gallery: f1Gallery('williams', '/images/f1_williams_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f10', category: 'deportiva', name: 'F1 Audi', price: 70000, image: '/images/f1/audi-frontal.jpg?v=3', gallery: f1Gallery('audi', '/images/f1_audi_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f11', category: 'deportiva', name: 'F1 Cadillac', price: 70000, image: '/images/f1/cadillac-frontal.jpg?v=2', gallery: f1Gallery('cadillac', '/images/f1_cadillac_new.png'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f12', category: 'deportiva', name: 'F1 Renault 2004', price: 70000, image: '/images/f1/renault-2004-frontal.jpg?v=2', gallery: f1Gallery('renault-2004', '/images/f1_renault_2004_new.jpg'), description: 'Sublimación full color. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f13', category: 'deportiva', name: 'F1 Mercedes Blanca', price: 70000, image: '/images/f1/mercedes-blanca-frontal.jpg?v=2', gallery: f1Gallery('mercedes-blanca', '/images/f1/mercedes-blanca-producto.jpg'), description: 'Sublimación full color. Edición Especial Mercedes Blanca. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f14', category: 'deportiva', name: 'F1 Ferrari HP', price: 70000, image: '/images/f1/ferrari-hp-frontal.jpg?v=2', gallery: f1Gallery('ferrari-hp', '/images/f1/ferrari-hp-producto.jpg'), description: 'Sublimación full color. Edición Especial Ferrari HP Roja y Blanca. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
    { id: 'f15', category: 'deportiva', name: 'F1 Cadillac Gold', price: 70000, image: '/images/f1/cadillac-gold-frontal.jpg?v=2', gallery: f1Gallery('cadillac-gold', '/images/f1/cadillac-gold-producto.jpg'), description: 'Sublimación full color. Edición Especial Cadillac F1 Black & Gold (#11 Checo o personalizable). Hecha a pedido, tallas S–XXL.' },
    { id: 'f16', category: 'deportiva', name: 'F1 Red Bull Azul', price: 70000, image: '/images/f1/redbull-azul-frontal.jpg?v=2', gallery: f1Gallery('redbull-azul', '/assets/aistudio/image_655ea029.png'), description: 'Sublimación full color. Edición Especial Red Bull Racing Azul y Marino. Nombre y número incluidos. Hecha a pedido, tallas S–XXL.' },
];
