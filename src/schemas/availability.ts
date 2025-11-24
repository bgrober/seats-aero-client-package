import { z } from 'zod';
import { BookingLinkSchema } from './common';
import { SourceSchema } from './enums';

/**
 * Individual flight segment in a trip
 */
export const AvailabilitySegmentSchema = z.object({
  flightNumber: z.string(),
  aircraft: z.string(),
  originAirport: z.string(),
  destinationAirport: z.string(),
  departureTime: z.string(), // ISO 8601 datetime string
  arrivalTime: z.string(), // ISO 8601 datetime string
  fareClass: z.string(),
  distance: z.number(),
});

export type AvailabilitySegment = z.infer<typeof AvailabilitySegmentSchema>;

/**
 * Complete trip with multiple segments
 */
export const AvailabilityTripSchema = z.object({
  segments: z.array(AvailabilitySegmentSchema),
  duration: z.number(),
  stops: z.number(),
  mileageCost: z.number(),
  taxes: z.number(),
  remainingSeats: z.number(),
  bookingLinks: z.array(BookingLinkSchema),
  revalidationId: z.string(),
});

export type AvailabilityTrip = z.infer<typeof AvailabilityTripSchema>;

/**
 * Availability summary object with cabin-specific fields
 * Supports Y (economy), W (premium), J (business), F (first)
 */
export const AvailabilitySchema = z.object({
  id: z.string(),
  date: z.string(), // ISO 8601 date string (YYYY-MM-DD)
  originAirport: z.string(),
  destinationAirport: z.string(),
  source: SourceSchema,

  // Economy cabin (Y)
  YAvailable: z.boolean(),
  YDirect: z.boolean(),
  YMileageCost: z.number().nullable(),
  YRemainingSeats: z.number().nullable(),
  YAirlines: z.array(z.string()),

  // Premium economy cabin (W)
  WAvailable: z.boolean(),
  WDirect: z.boolean(),
  WMileageCost: z.number().nullable(),
  WRemainingSeats: z.number().nullable(),
  WAirlines: z.array(z.string()),

  // Business cabin (J)
  JAvailable: z.boolean(),
  JDirect: z.boolean(),
  JMileageCost: z.number().nullable(),
  JRemainingSeats: z.number().nullable(),
  JAirlines: z.array(z.string()),

  // First cabin (F)
  FAvailable: z.boolean(),
  FDirect: z.boolean(),
  FMileageCost: z.number().nullable(),
  FRemainingSeats: z.number().nullable(),
  FAirlines: z.array(z.string()),
});

export type Availability = z.infer<typeof AvailabilitySchema>;
