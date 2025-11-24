import { z } from 'zod';

/**
 * Geographic coordinates
 */
export const CoordinatesSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

export type Coordinates = z.infer<typeof CoordinatesSchema>;

/**
 * Booking link with label and primary flag
 */
export const BookingLinkSchema = z.object({
  label: z.string(),
  link: z.string(),
  primary: z.boolean(),
});

export type BookingLink = z.infer<typeof BookingLinkSchema>;

/**
 * Pagination parameters
 */
export const PaginationSchema = z.object({
  cursor: z.number().optional(),
  skip: z.number().optional(),
  take: z.number().min(10).max(1000).optional(),
});

export type Pagination = z.infer<typeof PaginationSchema>;
