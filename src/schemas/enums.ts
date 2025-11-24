import { z } from 'zod';

/**
 * Supported mileage programs (22 total)
 */
export const SourceSchema = z.enum([
  'eurobonus',
  'virginatlantic',
  'aeromexico',
  'american',
  'delta',
  'etihad',
  'united',
  'emirates',
  'aeroplan',
  'alaska',
  'velocity',
  'qantas',
  'connectmiles',
  'azul',
  'smiles',
  'flyingblue',
  'jetblue',
  'qatar',
  'turkish',
  'singapore',
  'ethiopian',
  'saudia',
]);

export type Source = z.infer<typeof SourceSchema>;

/**
 * Cabin class options
 */
export const CabinClassSchema = z.enum([
  'economy',
  'premium',
  'business',
  'first',
]);

export type CabinClass = z.infer<typeof CabinClassSchema>;

/**
 * Order by options for search results
 */
export const OrderBySchema = z.enum([
  '', // default (no ordering)
  'lowest_mileage',
]);

export type OrderBy = z.infer<typeof OrderBySchema>;
