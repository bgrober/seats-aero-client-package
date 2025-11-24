/**
 * Seats.aero API SDK - Zod Schema Definitions and Types
 *
 * This module exports all Zod schemas and their inferred TypeScript types
 * for the Seats.aero API SDK.
 */

// Enums
export {
  SourceSchema,
  type Source,
  CabinClassSchema,
  type CabinClass,
  OrderBySchema,
  type OrderBy,
} from './enums';

// Common schemas
export {
  CoordinatesSchema,
  type Coordinates,
  BookingLinkSchema,
  type BookingLink,
  PaginationSchema,
  type Pagination,
} from './common';

// Availability schemas
export {
  AvailabilitySegmentSchema,
  type AvailabilitySegment,
  AvailabilityTripSchema,
  type AvailabilityTrip,
  AvailabilitySchema,
  type Availability,
} from './availability';

// Route schemas
export {
  RouteSchema,
  type Route,
} from './route';

// Request parameter schemas
export {
  CachedSearchParamsSchema,
  type CachedSearchParams,
  BulkAvailabilityParamsSchema,
  type BulkAvailabilityParams,
  GetTripParamsSchema,
  type GetTripParams,
  GetRoutesParamsSchema,
  type GetRoutesParams,
} from './requests';

// Response schemas
export {
  CachedSearchResponseSchema,
  type CachedSearchResponse,
  BulkAvailabilityResponseSchema,
  type BulkAvailabilityResponse,
  GetTripResponseSchema,
  type GetTripResponse,
  GetRoutesResponseSchema,
  type GetRoutesResponse,
} from './responses';
