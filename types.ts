export enum ShirtSize {
  S = 'S',
  M = 'M',
  L = 'L',
  XL = 'XL',
  XXL = 'XXL',
}

export enum ShirtColor {
  BLANCO = 'Blanco',
  NEGRO = 'Negro',
  AMARILLO = 'Amarillo',
  ROJO = 'Rojo',
  AZUL = 'Azul',
  VERDE = 'Verde',
  NARANJA = 'Naranja',
}

export type Category = 'deportiva' | 'custom' | 'amor_amistad';

export type CollectionSlug = 'camisetas' | 'buzos' | 'polos' | 'personaliza';

export type BuzoModality = 'deportivo' | 'burda';

export interface GalleryImage {
  src: string;
  label: string;
  focalClass?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  gallery?: GalleryImage[];
  category: Category;
  tags?: string[];
  description?: string;
}

export interface GarmentOption {
  id: string;
  label: string;
  garmentTypeName: string;
  price: number;
  subtitle: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  team: string;
  teamKey: 'ferrari' | 'mercedes' | 'mclaren' | 'redbull' | 'cadillac' | string;
  collection: CollectionSlug;
  garmentTypeLabel: string;
  price: number;
  options?: GarmentOption[];
  accentColor: string;
  secondaryColor: string;
  image: string;
  gallery: GalleryImage[];
  hasConceptualVisual?: boolean;
  isReferenceArtOnly?: boolean;
  customizableNameNumber: boolean;
  description: string;
  shortNote: string;
  badge?: string;
  route: string;
}

export interface DesignRequest {
  imageBase64: string | null;
  description: string;
  size: ShirtSize;
  color: ShirtColor;
  category: Category;
  placement: 'frente' | 'espalda' | 'ambos';
}