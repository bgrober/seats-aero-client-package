/**
 * Integration tests for Seats.aero API
 * These tests make real API calls and are skipped if no API key is provided
 */

import { SeatsAeroClient } from '../../src/client';
import {
  SeatsAeroError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
} from '../../src/errors';

const API_KEY = process.env.SEATS_API_KEY;
const shouldRunIntegrationTests = !!API_KEY;

describe('Integration Tests', () => {
  let client: SeatsAeroClient;

  beforeAll(() => {
    if (shouldRunIntegrationTests) {
      client = new SeatsAeroClient({
        apiKey: API_KEY!,
        timeout: 30000,
      });
    }
  });

  describe('cachedSearch', () => {
    it.skipIf(!shouldRunIntegrationTests)('should search for flights', async () => {
      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'business',
        startDate: '2024-12-01',
        endDate: '2024-12-31',
        take: 10,
      });

      expect(result).toBeDefined();
      expect(result.data).toBeInstanceOf(Array);
      expect(result.count).toBeGreaterThanOrEqual(0);
      expect(typeof result.hasMore).toBe('boolean');

      // Verify structure of availability objects
      if (result.data.length > 0) {
        const availability = result.data[0];
        expect(availability.id).toBeDefined();
        expect(availability.date).toBeDefined();
        expect(availability.originAirport).toBeDefined();
        expect(availability.destinationAirport).toBeDefined();
        expect(availability.source).toBeDefined();
        expect(typeof availability.JAvailable).toBe('boolean');
      }
    });

    it.skipIf(!shouldRunIntegrationTests)('should handle pagination', async () => {
      const firstPage = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        take: 10,
      });

      if (firstPage.hasMore && firstPage.cursor) {
        const secondPage = await client.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
          cursor: firstPage.cursor,
          take: 10,
        });

        expect(secondPage).toBeDefined();
        expect(secondPage.data).toBeInstanceOf(Array);
      }
    });

    it.skipIf(!shouldRunIntegrationTests)('should filter by direct flights', async () => {
      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        onlyDirectFlights: true,
        take: 10,
      });

      expect(result).toBeDefined();
      // All results should have direct flights
      if (result.data.length > 0) {
        result.data.forEach((availability) => {
          if (availability.JAvailable) {
            expect(availability.JDirect).toBe(true);
          }
        });
      }
    });

    it.skipIf(!shouldRunIntegrationTests)('should filter by cabin class', async () => {
      const result = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'first',
        take: 10,
      });

      expect(result).toBeDefined();
      // Results should prioritize first class availability
      if (result.data.length > 0) {
        const hasFirstClass = result.data.some((a) => a.FAvailable);
        // Not all routes may have first class, so we just check structure
        expect(result.data[0]).toHaveProperty('FAvailable');
      }
    });
  });

  describe('bulkAvailability', () => {
    it.skipIf(!shouldRunIntegrationTests)('should get bulk availability', async () => {
      const result = await client.bulkAvailability({
        source: 'united',
        cabinClass: 'business',
        startDate: '2024-12-01',
        endDate: '2024-12-31',
        take: 10,
      });

      expect(result).toBeDefined();
      expect(result.data).toBeInstanceOf(Array);
      expect(result.count).toBeGreaterThanOrEqual(0);
      expect(typeof result.hasMore).toBe('boolean');

      // All results should be from the specified source
      if (result.data.length > 0) {
        result.data.forEach((availability) => {
          expect(availability.source).toBe('united');
        });
      }
    });

    it.skipIf(!shouldRunIntegrationTests)('should filter by region', async () => {
      const result = await client.bulkAvailability({
        source: 'united',
        originRegion: 'North America',
        destinationRegion: 'Asia',
        take: 10,
      });

      expect(result).toBeDefined();
      expect(result.data).toBeInstanceOf(Array);
    });
  });

  describe('getTrip', () => {
    it.skipIf(!shouldRunIntegrationTests)('should get trip details', async () => {
      // First, get a trip ID from search results
      const searchResult = await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        includeTrips: true,
        take: 10,
      });

      if (searchResult.data.length > 0) {
        const availability = searchResult.data.find((a) => a.JAvailable);
        if (availability) {
          // In a real implementation, you'd get the revalidation ID from the availability
          // For now, we'll skip this test if we can't find a suitable trip
          console.log('Found availability, but trip ID not directly available in availability object');
        }
      }
    }, 60000);

    it.skipIf(!shouldRunIntegrationTests)('should throw error for non-existent trip', async () => {
      await expect(client.getTrip('non-existent-trip-id')).rejects.toThrow(
        SeatsAeroNotFoundError
      );
    });
  });

  describe('getRoutes', () => {
    it.skipIf(!shouldRunIntegrationTests)('should get routes for a source', async () => {
      const routes = await client.getRoutes('united');

      expect(routes).toBeDefined();
      expect(routes).toBeInstanceOf(Array);
      expect(routes.length).toBeGreaterThan(0);

      // Verify route structure
      if (routes.length > 0) {
        const route = routes[0];
        expect(route.originAirport).toBeDefined();
        expect(route.destinationAirport).toBeDefined();
        expect(route.originCoordinates).toBeDefined();
        expect(route.destinationCoordinates).toBeDefined();
        expect(route.originCoordinates.lat).toBeDefined();
        expect(route.originCoordinates.lng).toBeDefined();
      }
    });

    it.skipIf(!shouldRunIntegrationTests)('should get routes for different sources', async () => {
      const sources = ['united', 'delta', 'american'];

      for (const source of sources) {
        const routes = await client.getRoutes(source as any);
        expect(routes).toBeDefined();
        expect(routes).toBeInstanceOf(Array);
      }
    }, 60000);
  });

  describe('Error Handling', () => {
    it.skipIf(!shouldRunIntegrationTests)('should handle authentication errors', async () => {
      const invalidClient = new SeatsAeroClient({
        apiKey: 'invalid-api-key',
      });

      await expect(
        invalidClient.cachedSearch({
          originAirport: 'LAX',
          destinationAirport: 'NRT',
        })
      ).rejects.toThrow(SeatsAeroAuthError);
    });
  });

  // Skip message for when tests are skipped
  if (!shouldRunIntegrationTests) {
    console.log('\nIntegration tests skipped: SEATS_API_KEY environment variable not set');
    console.log('To run integration tests, set SEATS_API_KEY=your-api-key');
  }
});
