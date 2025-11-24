/**
 * Seats.aero SDK - Official TypeScript SDK for the Seats.aero Partner API
 *
 * Search for airline award availability across 22+ mileage programs.
 *
 * @packageDocumentation
 *
 * @example
 * ```typescript
 * import { SeatsAeroClient } from '@seats-aero/sdk';
 *
 * const client = new SeatsAeroClient({
 *   apiKey: process.env.SEATS_AERO_API_KEY!,
 * });
 *
 * // Search for award availability
 * const results = await client.cachedSearch({
 *   originAirport: 'LAX',
 *   destinationAirport: 'NRT',
 *   cabinClass: 'business',
 *   startDate: '2024-06-01',
 *   endDate: '2024-06-30',
 * });
 *
 * // Process results
 * for (const availability of results.data) {
 *   if (availability.JAvailable) {
 *     console.log(`Business class available on ${availability.date}`);
 *     console.log(`Mileage cost: ${availability.JMileageCost}`);
 *   }
 * }
 * ```
 */

// Main client
export { SeatsAeroClient, type SeatsAeroClientConfig } from './client';

// Schemas and types
export * from './schemas';

// Error classes
export * from './errors';

// Utilities (for advanced use cases)
export * from './utils';
