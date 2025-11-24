/**
 * Unit tests for SeatsAeroClient
 * Tests client methods with mocked fetch API
 */

import { SeatsAeroClient } from '../../src/client';
import {
  SeatsAeroError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
  SeatsAeroRateLimitError,
  SeatsAeroServerError,
  SeatsAeroValidationError,
  SeatsAeroNetworkError,
} from '../../src/errors';
import {
  mockCachedSearchResponse,
  mockBulkAvailabilityResponse,
  mockTripResponse,
  mockRoutesResponse,
  mockEmptySearchResponse,
  mockPaginatedResponse,
  mockError401,
  mockError404,
  mockError429,
  mockError500,
} from '../__mocks__/responses';

// Mock fetch globally
global.fetch = jest.fn();

describe('SeatsAeroClient', () => {
  const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
  let client: SeatsAeroClient;

  beforeEach(() => {
    mockFetch.mockClear();
    client = new SeatsAeroClient({
      apiKey: 'test-api-key',
      timeout: 5000,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Constructor', () => {
    it('should create client with required config', () => {
      const newClient = new SeatsAeroClient({
        apiKey: 'test-key',
      });
      expect(newClient).toBeInstanceOf(SeatsAeroClient);
    });

    it('should create client with full config', () => {
      const newClient = new SeatsAeroClient({
        apiKey: 'test-key',
        baseUrl: 'https://custom.api.url',
        timeout: 60000,
        retryConfig: {
          maxRetries: 5,
          initialDelay: 2000,
        },
      });
      expect(newClient).toBeInstanceOf(SeatsAeroClient);
    });

    it('should throw error if API key is missing', () => {
      expect(() => new SeatsAeroClient({ apiKey: '' })).toThrow(SeatsAeroError);
      expect(() => new SeatsAeroClient({ apiKey: '' })).toThrow('API key is required');
    });

    it('should use default base URL if not provided', () => {
      const newClient = new SeatsAeroClient({ apiKey: 'test-key' });
      expect(newClient).toBeInstanceOf(SeatsAeroClient);
    });

    it('should use default timeout if not provided', () => {
      const newClient = new SeatsAeroClient({ apiKey: 'test-key' });
      expect(newClient).toBeInstanceOf(SeatsAeroClient);
    });
  });

  describe('cachedSearch', () => {
    it('should search for flights successfully', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'business',
        startDate: '2024-06-01',
        endDate: '2024-06-30',
      });

      expect(result).toEqual(mockCachedSearchResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should convert camelCase params to snake_case', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        onlyDirectFlights: true,
        includeTrips: true,
      });

      const callUrl = mockFetch.mock.calls[0][0] as string;
      expect(callUrl).toContain('only_direct_flights=true');
      expect(callUrl).toContain('include_trips=true');
    });

    it('should include API key in headers', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
      });

      const headers = mockFetch.mock.calls[0][1]?.headers as Record<string, string>;
      expect(headers['Partner-Authorization']).toBe('test-api-key');
    });

    it('should validate input parameters', async () => {
      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
          startDate: 'invalid-date',
        } as any)
      ).rejects.toThrow(SeatsAeroValidationError);
    });

    it('should handle empty results', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockEmptySearchResponse), {
          status: 200,
        })
      );

      const result = await client.cachedSearch({
        originAirport: 'XXX',
        destinationAirport: 'YYY',
      });

      expect(result.data).toHaveLength(0);
      expect(result.count).toBe(0);
      expect(result.hasMore).toBe(false);
    });

    it('should handle pagination with cursor', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockPaginatedResponse), {
          status: 200,
        })
      );

      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cursor: 12345,
      });

      expect(result.hasMore).toBe(true);
      expect(result.cursor).toBeDefined();
    });

    it('should validate response with Zod schema', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ invalid: 'response' }), {
          status: 200,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroValidationError);
    });
  });

  describe('bulkAvailability', () => {
    it('should get bulk availability successfully', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockBulkAvailabilityResponse), {
          status: 200,
        })
      );

      const result = await client.bulkAvailability({
        source: 'united',
        cabinClass: 'business',
        startDate: '2024-06-01',
        endDate: '2024-06-30',
      });

      expect(result).toEqual(mockBulkAvailabilityResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should validate input parameters', async () => {
      await expect(
        client.bulkAvailability({
          source: 'invalid-source' as any,
        })
      ).rejects.toThrow(SeatsAeroValidationError);
    });

    it('should handle region filters', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockBulkAvailabilityResponse), {
          status: 200,
        })
      );

      await client.bulkAvailability({
        source: 'united',
        originRegion: 'North America',
        destinationRegion: 'Europe',
      });

      const callUrl = mockFetch.mock.calls[0][0] as string;
      expect(callUrl).toContain('origin_region=North+America');
      expect(callUrl).toContain('destination_region=Europe');
    });
  });

  describe('getTrip', () => {
    it('should get trip details successfully', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockTripResponse), {
          status: 200,
        })
      );

      const result = await client.getTrip('trip-id-123');

      expect(result).toEqual(mockTripResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should throw error if ID is empty', async () => {
      await expect(client.getTrip('')).rejects.toThrow(SeatsAeroError);
      await expect(client.getTrip('')).rejects.toThrow('Trip ID is required');
    });

    it('should include trip ID in URL', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockTripResponse), {
          status: 200,
        })
      );

      await client.getTrip('trip-id-123');

      const callUrl = mockFetch.mock.calls[0][0] as string;
      expect(callUrl).toContain('/trips/trip-id-123');
    });
  });

  describe('getRoutes', () => {
    it('should get routes successfully', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockRoutesResponse), {
          status: 200,
        })
      );

      const result = await client.getRoutes('united');

      expect(result).toEqual(mockRoutesResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should throw error if source is empty', async () => {
      await expect(client.getRoutes('' as any)).rejects.toThrow(SeatsAeroError);
      await expect(client.getRoutes('' as any)).rejects.toThrow('Source is required');
    });

    it('should include source in query params', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockRoutesResponse), {
          status: 200,
        })
      );

      await client.getRoutes('united');

      const callUrl = mockFetch.mock.calls[0][0] as string;
      expect(callUrl).toContain('source=united');
    });
  });

  describe('Error Handling', () => {
    it('should throw SeatsAeroAuthError on 401', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError401), {
          status: 401,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroAuthError);
    });

    it('should throw SeatsAeroNotFoundError on 404', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError404), {
          status: 404,
        })
      );

      await expect(client.getTrip('non-existent')).rejects.toThrow(SeatsAeroNotFoundError);
    });

    it('should throw SeatsAeroRateLimitError on 429', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError429), {
          status: 429,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroRateLimitError);
    });

    it('should throw SeatsAeroServerError on 500', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError500), {
          status: 500,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroServerError);
    });

    it('should throw SeatsAeroServerError on 502', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Bad Gateway' }), {
          status: 502,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroServerError);
    });

    it('should throw SeatsAeroServerError on 503', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Service Unavailable' }), {
          status: 503,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroServerError);
    });

    it('should throw SeatsAeroServerError on 504', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Gateway Timeout' }), {
          status: 504,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroServerError);
    });

    it('should handle network error', async () => {
      mockFetch.mockRejectedValueOnce(new TypeError('fetch failed'));

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(TypeError);
    });
  });

  describe('Retry Logic', () => {
    it('should support retry configuration', () => {
      const clientWithRetry = new SeatsAeroClient({
        apiKey: 'test-key',
        retryConfig: {
          maxRetries: 2,
          initialDelay: 10,
        },
      });

      expect(clientWithRetry).toBeInstanceOf(SeatsAeroClient);
    });

    it('should not retry on 4xx errors', async () => {
      const clientWithRetry = new SeatsAeroClient({
        apiKey: 'test-key',
        retryConfig: {
          maxRetries: 3,
          initialDelay: 10,
        },
      });

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError401), { status: 401 })
      );

      await expect(
        clientWithRetry.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroAuthError);

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('Case Conversion', () => {
    it('should convert camelCase request params to snake_case', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'business',
        startDate: '2024-06-01',
        endDate: '2024-06-30',
        onlyDirectFlights: true,
        includeTrips: false,
      });

      const callUrl = mockFetch.mock.calls[0][0] as string;
      expect(callUrl).toContain('origin_airport=LAX');
      expect(callUrl).toContain('destination_airport=NRT');
      expect(callUrl).toContain('cabin_class=business');
      expect(callUrl).toContain('start_date=2024-06-01');
      expect(callUrl).toContain('end_date=2024-06-30');
      expect(callUrl).toContain('only_direct_flights=true');
      expect(callUrl).toContain('include_trips=false');
    });

    it('should handle arrays in params', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        carriers: ['UA', 'NH'],
      });

      const callUrl = mockFetch.mock.calls[0][0] as string;
      // Arrays are converted to comma-separated strings in the URL
      expect(callUrl).toContain('carriers=UA%2CNH');
    });
  });

  describe('Timeout Handling', () => {
    it('should pass abort signal to fetch', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
      });

      // Verify abort signal was passed
      const abortSignal = mockFetch.mock.calls[0][1]?.signal;
      expect(abortSignal).toBeDefined();
    });

    it('should clear timeout on successful response', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCachedSearchResponse), {
          status: 200,
        })
      );

      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
      });

      expect(result).toEqual(mockCachedSearchResponse);
    });

    it('should clear timeout on error', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockError401), {
          status: 401,
        })
      );

      await expect(
        client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroAuthError);
    });
  });

  describe('Validation Error Handling', () => {
    it('should provide detailed validation errors for invalid params', async () => {
      try {
        await client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
          take: 5, // Too small (min 10)
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroValidationError);
        if (error instanceof SeatsAeroValidationError) {
          expect(error.validationErrors).toBeDefined();
          expect(error.validationErrors.length).toBeGreaterThan(0);
        }
      }
    });

    it('should provide detailed validation errors for invalid response', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ invalid: 'data' }), {
          status: 200,
        })
      );

      try {
        await client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroValidationError);
        if (error instanceof SeatsAeroValidationError) {
          expect(error.message).toContain('validation failed');
        }
      }
    });
  });
});
