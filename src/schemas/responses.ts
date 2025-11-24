import { z } from 'zod';
import { AvailabilitySchema, AvailabilityTripSchema } from './availability';
import { RouteSchema } from './route';

/**
 * Response from cached search endpoint
 */
export const CachedSearchResponseSchema = z.object({
  data: z.array(AvailabilitySchema),
  count: z.number(),
  hasMore: z.boolean(),
  cursor: z.number().optional(),
});

export type CachedSearchResponse = z.infer<typeof CachedSearchResponseSchema>;

/**
 * Response from bulk availability endpoint
 */
export const BulkAvailabilityResponseSchema = z.object({
  data: z.array(AvailabilitySchema),
  count: z.number(),
  hasMore: z.boolean(),
  cursor: z.number().optional(),
});

export type BulkAvailabilityResponse = z.infer<typeof BulkAvailabilityResponseSchema>;

/**
 * Response from get trip endpoint
 */
export const GetTripResponseSchema = AvailabilityTripSchema;

export type GetTripResponse = z.infer<typeof GetTripResponseSchema>;

/**
 * Response from get routes endpoint
 */
export const GetRoutesResponseSchema = z.array(RouteSchema);

export type GetRoutesResponse = z.infer<typeof GetRoutesResponseSchema>;
