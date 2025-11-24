import { z } from 'zod';
import { CoordinatesSchema } from './common';

/**
 * Route between two airports with geographic coordinates
 */
export const RouteSchema = z.object({
  originAirport: z.string(),
  destinationAirport: z.string(),
  originCoordinates: CoordinatesSchema,
  destinationCoordinates: CoordinatesSchema,
});

export type Route = z.infer<typeof RouteSchema>;
