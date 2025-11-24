import { z } from 'zod';
import { CabinClassSchema, OrderBySchema, SourceSchema } from './enums';

/**
 * Date string in YYYY-MM-DD format
 */
const DateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

/**
 * Two-character airline carrier code
 */
const CarrierCodeSchema = z.string().length(2);

/**
 * Parameters for cached search endpoint
 */
export const CachedSearchParamsSchema = z.object({
  // Required
  originAirport: z.string(),
  destinationAirport: z.string(),

  // Optional
  cabinClass: CabinClassSchema.optional(),
  startDate: DateStringSchema.optional(),
  endDate: DateStringSchema.optional(),
  departureDate: DateStringSchema.optional(),
  cursor: z.number().optional(),
  skip: z.number().optional(),
  take: z.number().min(10).max(1000).optional(),
  orderBy: OrderBySchema.optional(),
  includeTrips: z.boolean().optional(),
  onlyDirectFlights: z.boolean().optional(),
  carriers: z.array(CarrierCodeSchema).optional(),
});

export type CachedSearchParams = z.infer<typeof CachedSearchParamsSchema>;

/**
 * Parameters for bulk availability endpoint
 */
export const BulkAvailabilityParamsSchema = z.object({
  // Required
  source: SourceSchema,

  // Optional
  cabinClass: CabinClassSchema.optional(),
  startDate: DateStringSchema.optional(),
  endDate: DateStringSchema.optional(),
  originRegion: z.string().optional(),
  destinationRegion: z.string().optional(),
  take: z.number().min(10).max(1000).optional(),
  skip: z.number().optional(),
  cursor: z.number().optional(),
});

export type BulkAvailabilityParams = z.infer<typeof BulkAvailabilityParamsSchema>;

/**
 * Parameters for get trip endpoint
 */
export const GetTripParamsSchema = z.object({
  id: z.string(),
});

export type GetTripParams = z.infer<typeof GetTripParamsSchema>;

/**
 * Parameters for get routes endpoint
 */
export const GetRoutesParamsSchema = z.object({
  source: SourceSchema,
});

export type GetRoutesParams = z.infer<typeof GetRoutesParamsSchema>;
