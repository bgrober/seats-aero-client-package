/**
 * SeatsAeroClient - Main SDK client for Seats.aero Partner API
 *
 * @example
 * ```typescript
 * import { SeatsAeroClient } from '@seats-aero/sdk';
 *
 * const client = new SeatsAeroClient({
 *   apiKey: 'your-api-key',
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
 * ```
 */

import { z, ZodSchema } from 'zod';
import {
  buildUrl,
  createHeaders,
  handleResponse,
  withRetry,
  type RetryConfig,
} from './utils';
import {
  SeatsAeroError,
  SeatsAeroValidationError,
  SeatsAeroNetworkError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
  SeatsAeroRateLimitError,
  SeatsAeroServerError,
  type ValidationErrorDetail,
} from './errors';
import {
  CachedSearchParamsSchema,
  type CachedSearchParams,
  BulkAvailabilityParamsSchema,
  type BulkAvailabilityParams,
  CachedSearchResponseSchema,
  type CachedSearchResponse,
  BulkAvailabilityResponseSchema,
  type BulkAvailabilityResponse,
  GetTripResponseSchema,
  type AvailabilityTrip,
  GetRoutesResponseSchema,
  type Route,
  type Source,
} from './schemas';
import { SeatsAeroApiError } from './utils/http';

/**
 * Configuration options for the SeatsAeroClient
 */
export interface SeatsAeroClientConfig {
  /**
   * Your Seats.aero Partner API key
   * Get your API key from: https://seats.aero/partner-api
   */
  apiKey: string;

  /**
   * Base URL for the Seats.aero API
   * @default 'https://seats.aero/partnerapi'
   */
  baseUrl?: string;

  /**
   * Request timeout in milliseconds
   * @default 30000 (30 seconds)
   */
  timeout?: number;

  /**
   * Configuration for automatic retry on transient failures
   */
  retryConfig?: RetryConfig;
}

/**
 * Main client for interacting with the Seats.aero Partner API
 */
export class SeatsAeroClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly retryConfig: RetryConfig | undefined;

  /**
   * Creates a new SeatsAeroClient instance
   *
   * @param config - Client configuration options
   *
   * @example
   * ```typescript
   * const client = new SeatsAeroClient({
   *   apiKey: 'your-api-key',
   *   timeout: 60000, // 60 seconds
   *   retryConfig: {
   *     maxRetries: 5,
   *     initialDelay: 2000,
   *   },
   * });
   * ```
   */
  constructor(config: SeatsAeroClientConfig) {
    if (!config.apiKey) {
      throw new SeatsAeroError('API key is required');
    }

    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? 'https://seats.aero/partnerapi';
    this.timeout = config.timeout ?? 30000;
    this.retryConfig = config.retryConfig;
  }

  /**
   * Converts camelCase object keys to snake_case for API requests
   * @private
   */
  private convertToSnakeCase(obj: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      // Convert camelCase to snake_case
      const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

      // Handle array values (like carriers)
      if (Array.isArray(value)) {
        result[snakeKey] = value;
      }
      // Handle nested objects recursively
      else if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
        result[snakeKey] = this.convertToSnakeCase(value);
      }
      // Handle primitive values
      else {
        result[snakeKey] = value;
      }
    }

    return result;
  }

  /**
   * Converts snake_case object keys to camelCase for SDK responses
   * @private
   */
  private convertToCamelCase(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.convertToCamelCase(item));
    }

    if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
      const result: Record<string, any> = {};

      for (const [key, value] of Object.entries(obj)) {
        // Convert snake_case to camelCase
        const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

        result[camelKey] = this.convertToCamelCase(value);
      }

      return result;
    }

    return obj;
  }

  /**
   * Makes a request to the Seats.aero API
   * @private
   */
  private async request<T>(
    path: string,
    params?: Record<string, any>,
    zodSchema?: ZodSchema
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      // Convert camelCase params to snake_case for the API
      const apiParams = params ? this.convertToSnakeCase(params) : undefined;

      // Build URL with query parameters
      const url = buildUrl(this.baseUrl, path, apiParams);

      // Create headers with API key
      const headers = createHeaders(this.apiKey);

      // Execute request with retry logic
      const response = await withRetry(
        async () => {
          return await fetch(url, {
            method: 'GET',
            headers,
            signal: controller.signal,
          });
        },
        this.retryConfig
      );

      // Handle response and parse JSON
      const data = await handleResponse<any>(response);

      // Validate response with Zod schema if provided
      if (zodSchema) {
        try {
          const validated = zodSchema.parse(data);
          return validated as T;
        } catch (error) {
          if (error instanceof z.ZodError) {
            const validationErrors: ValidationErrorDetail[] = error.errors.map((err) => ({
              path: err.path.map(String),
              message: err.message,
              code: err.code,
            }));

            throw new SeatsAeroValidationError(
              'Response validation failed',
              validationErrors,
              error
            );
          }
          throw error;
        }
      }

      return data as T;
    } catch (error) {
      // Re-throw validation errors as-is
      if (error instanceof SeatsAeroValidationError) {
        throw error;
      }

      // Handle abort/timeout errors
      if (error instanceof Error && error.name === 'AbortError') {
        throw new SeatsAeroNetworkError(
          `Request timeout after ${this.timeout}ms`,
          error
        );
      }

      // Convert SeatsAeroApiError to specific error types
      if (error instanceof SeatsAeroApiError) {
        switch (error.statusCode) {
          case 401:
            throw new SeatsAeroAuthError(error.message, error);
          case 404:
            throw new SeatsAeroNotFoundError(error.message, error);
          case 429:
            throw new SeatsAeroRateLimitError(error.message, undefined, error);
          case 500:
          case 502:
          case 503:
          case 504:
            throw new SeatsAeroServerError(error.message, error.statusCode, error);
          default:
            throw new SeatsAeroError(error.message, error.statusCode, error);
        }
      }

      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new SeatsAeroNetworkError('Network request failed', error);
      }

      // Re-throw unknown errors
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Search for award availability using cached data
   *
   * Returns availability data from Seats.aero's regularly updated cache.
   * This endpoint is fast and doesn't require waiting for live searches.
   *
   * @param params - Search parameters
   * @returns Paginated availability results
   *
   * @example
   * ```typescript
   * // Search for business class flights from LAX to NRT in June
   * const results = await client.cachedSearch({
   *   originAirport: 'LAX',
   *   destinationAirport: 'NRT',
   *   cabinClass: 'business',
   *   startDate: '2024-06-01',
   *   endDate: '2024-06-30',
   *   onlyDirectFlights: true,
   * });
   *
   * console.log(`Found ${results.count} results`);
   * console.log(`Has more: ${results.hasMore}`);
   *
   * // Paginate through results
   * if (results.hasMore && results.cursor) {
   *   const nextPage = await client.cachedSearch({
   *     originAirport: 'LAX',
   *     destinationAirport: 'NRT',
   *     cursor: results.cursor,
   *   });
   * }
   * ```
   */
  async cachedSearch(params: CachedSearchParams): Promise<CachedSearchResponse> {
    // Validate input parameters
    try {
      CachedSearchParamsSchema.parse(params);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors: ValidationErrorDetail[] = error.errors.map((err) => ({
          path: err.path.map(String),
          message: err.message,
          code: err.code,
        }));

        throw new SeatsAeroValidationError(
          'Invalid search parameters',
          validationErrors,
          error
        );
      }
      throw error;
    }

    return this.request<CachedSearchResponse>(
      '/search',
      params,
      CachedSearchResponseSchema
    );
  }

  /**
   * Get bulk availability data across multiple routes
   *
   * Retrieve availability for all routes supported by a specific mileage program.
   * Useful for building award calendars or finding the best deals across a network.
   *
   * @param params - Bulk availability parameters
   * @returns Paginated availability results
   *
   * @example
   * ```typescript
   * // Get all United MileagePlus business class availability in June
   * const results = await client.bulkAvailability({
   *   source: 'united',
   *   cabinClass: 'business',
   *   startDate: '2024-06-01',
   *   endDate: '2024-06-30',
   *   take: 100,
   * });
   *
   * // Filter by region
   * const europeResults = await client.bulkAvailability({
   *   source: 'united',
   *   originRegion: 'North America',
   *   destinationRegion: 'Europe',
   *   cabinClass: 'business',
   * });
   * ```
   */
  async bulkAvailability(
    params: BulkAvailabilityParams
  ): Promise<BulkAvailabilityResponse> {
    // Validate input parameters
    try {
      BulkAvailabilityParamsSchema.parse(params);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors: ValidationErrorDetail[] = error.errors.map((err) => ({
          path: err.path.map(String),
          message: err.message,
          code: err.code,
        }));

        throw new SeatsAeroValidationError(
          'Invalid bulk availability parameters',
          validationErrors,
          error
        );
      }
      throw error;
    }

    return this.request<BulkAvailabilityResponse>(
      '/availability',
      params,
      BulkAvailabilityResponseSchema
    );
  }

  /**
   * Get detailed trip information by ID
   *
   * Retrieve complete details about a specific trip, including all segments,
   * mileage costs, taxes, and booking links.
   *
   * @param id - Trip ID (revalidation ID from availability results)
   * @returns Complete trip details
   *
   * @example
   * ```typescript
   * // Get trip details
   * const trip = await client.getTrip('trip-id-from-search-results');
   *
   * console.log(`Trip duration: ${trip.duration} minutes`);
   * console.log(`Number of stops: ${trip.stops}`);
   * console.log(`Mileage cost: ${trip.mileageCost}`);
   * console.log(`Taxes: $${trip.taxes}`);
   *
   * // Access segments
   * trip.segments.forEach((segment, index) => {
   *   console.log(`Segment ${index + 1}: ${segment.flightNumber}`);
   *   console.log(`  ${segment.originAirport} -> ${segment.destinationAirport}`);
   *   console.log(`  Departs: ${segment.departureTime}`);
   * });
   *
   * // Get booking links
   * trip.bookingLinks.forEach((link) => {
   *   console.log(`Book on ${link.source}: ${link.url}`);
   * });
   * ```
   */
  async getTrip(id: string): Promise<AvailabilityTrip> {
    if (!id) {
      throw new SeatsAeroError('Trip ID is required');
    }

    return this.request<AvailabilityTrip>(
      `/trips/${id}`,
      undefined,
      GetTripResponseSchema
    );
  }

  /**
   * Get all available routes for a mileage program
   *
   * Retrieve a list of all routes (origin-destination pairs) that are
   * tracked for a specific mileage program.
   *
   * @param source - Mileage program identifier
   * @returns Array of available routes
   *
   * @example
   * ```typescript
   * // Get all routes for United MileagePlus
   * const routes = await client.getRoutes('united');
   *
   * console.log(`Found ${routes.length} routes`);
   *
   * // Find routes from a specific airport
   * const laxRoutes = routes.filter(r => r.originAirport === 'LAX');
   * console.log(`Routes from LAX: ${laxRoutes.length}`);
   *
   * // Display route information
   * routes.slice(0, 5).forEach((route) => {
   *   console.log(`${route.originAirport} -> ${route.destinationAirport}`);
   *   console.log(`  Origin: ${route.originCity}, ${route.originCountry}`);
   *   console.log(`  Destination: ${route.destinationCity}, ${route.destinationCountry}`);
   *   console.log(`  Distance: ${route.distance} miles`);
   * });
   * ```
   */
  async getRoutes(source: Source): Promise<Route[]> {
    if (!source) {
      throw new SeatsAeroError('Source is required');
    }

    return this.request<Route[]>(
      '/routes',
      { source },
      GetRoutesResponseSchema
    );
  }
}
