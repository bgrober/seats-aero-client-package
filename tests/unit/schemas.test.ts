/**
 * Unit tests for Zod schemas
 * Tests validation logic for all schemas
 */

import { z } from 'zod';
import {
  SourceSchema,
  CabinClassSchema,
  OrderBySchema,
  CoordinatesSchema,
  BookingLinkSchema,
  PaginationSchema,
  AvailabilitySegmentSchema,
  AvailabilityTripSchema,
  AvailabilitySchema,
  RouteSchema,
  CachedSearchParamsSchema,
  BulkAvailabilityParamsSchema,
  GetTripParamsSchema,
  GetRoutesParamsSchema,
  CachedSearchResponseSchema,
  BulkAvailabilityResponseSchema,
  GetTripResponseSchema,
  GetRoutesResponseSchema,
} from '../../src/schemas';
import {
  mockAvailability1,
  mockCachedSearchResponse,
  mockBulkAvailabilityResponse,
  mockTripResponse,
  mockRoutesResponse,
} from '../__mocks__/responses';

describe('Enum Schemas', () => {
  describe('SourceSchema', () => {
    it('should validate valid source values', () => {
      expect(() => SourceSchema.parse('united')).not.toThrow();
      expect(() => SourceSchema.parse('american')).not.toThrow();
      expect(() => SourceSchema.parse('delta')).not.toThrow();
      expect(() => SourceSchema.parse('alaska')).not.toThrow();
      expect(() => SourceSchema.parse('aeroplan')).not.toThrow();
    });

    it('should reject invalid source values', () => {
      expect(() => SourceSchema.parse('invalid')).toThrow(z.ZodError);
      expect(() => SourceSchema.parse('')).toThrow(z.ZodError);
      expect(() => SourceSchema.parse(123)).toThrow(z.ZodError);
    });

    it('should support all 22 mileage programs', () => {
      const validSources = [
        'eurobonus',
        'virginatlantic',
        'aeromexico',
        'american',
        'delta',
        'etihad',
        'united',
        'emirates',
        'aeroplan',
        'alaska',
        'velocity',
        'qantas',
        'connectmiles',
        'azul',
        'smiles',
        'flyingblue',
        'jetblue',
        'qatar',
        'turkish',
        'singapore',
        'ethiopian',
        'saudia',
      ];

      validSources.forEach((source) => {
        expect(() => SourceSchema.parse(source)).not.toThrow();
      });
    });
  });

  describe('CabinClassSchema', () => {
    it('should validate valid cabin class values', () => {
      expect(() => CabinClassSchema.parse('economy')).not.toThrow();
      expect(() => CabinClassSchema.parse('premium')).not.toThrow();
      expect(() => CabinClassSchema.parse('business')).not.toThrow();
      expect(() => CabinClassSchema.parse('first')).not.toThrow();
    });

    it('should reject invalid cabin class values', () => {
      expect(() => CabinClassSchema.parse('coach')).toThrow(z.ZodError);
      expect(() => CabinClassSchema.parse('firstclass')).toThrow(z.ZodError);
      expect(() => CabinClassSchema.parse('')).toThrow(z.ZodError);
    });
  });

  describe('OrderBySchema', () => {
    it('should validate valid order by values', () => {
      expect(() => OrderBySchema.parse('')).not.toThrow();
      expect(() => OrderBySchema.parse('lowest_mileage')).not.toThrow();
    });

    it('should reject invalid order by values', () => {
      expect(() => OrderBySchema.parse('highest_mileage')).toThrow(z.ZodError);
      expect(() => OrderBySchema.parse('date')).toThrow(z.ZodError);
    });
  });
});

describe('Common Schemas', () => {
  describe('CoordinatesSchema', () => {
    it('should validate valid coordinates', () => {
      const valid = { lat: 33.9416, lng: -118.4085 };
      expect(() => CoordinatesSchema.parse(valid)).not.toThrow();
    });

    it('should reject invalid coordinates', () => {
      expect(() => CoordinatesSchema.parse({ lat: 33.9416 })).toThrow(z.ZodError);
      expect(() => CoordinatesSchema.parse({ lng: -118.4085 })).toThrow(z.ZodError);
      expect(() => CoordinatesSchema.parse({ lat: 'invalid', lng: -118.4085 })).toThrow(z.ZodError);
    });
  });

  describe('BookingLinkSchema', () => {
    it('should validate valid booking link', () => {
      const valid = {
        label: 'United Airlines',
        link: 'https://www.united.com',
        primary: true,
      };
      expect(() => BookingLinkSchema.parse(valid)).not.toThrow();
    });

    it('should reject invalid booking link', () => {
      expect(() => BookingLinkSchema.parse({ label: 'Test' })).toThrow(z.ZodError);
      expect(() => BookingLinkSchema.parse({ link: 'https://test.com' })).toThrow(z.ZodError);
    });
  });

  describe('PaginationSchema', () => {
    it('should validate valid pagination params', () => {
      expect(() => PaginationSchema.parse({ cursor: 123 })).not.toThrow();
      expect(() => PaginationSchema.parse({ skip: 10 })).not.toThrow();
      expect(() => PaginationSchema.parse({ take: 100 })).not.toThrow();
      expect(() => PaginationSchema.parse({})).not.toThrow();
    });

    it('should enforce take min and max limits', () => {
      expect(() => PaginationSchema.parse({ take: 10 })).not.toThrow();
      expect(() => PaginationSchema.parse({ take: 1000 })).not.toThrow();
      expect(() => PaginationSchema.parse({ take: 9 })).toThrow(z.ZodError);
      expect(() => PaginationSchema.parse({ take: 1001 })).toThrow(z.ZodError);
    });
  });
});

describe('Request Parameter Schemas', () => {
  describe('CachedSearchParamsSchema', () => {
    it('should validate valid search params', () => {
      const valid = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'business' as const,
        startDate: '2024-06-01',
        endDate: '2024-06-30',
      };
      expect(() => CachedSearchParamsSchema.parse(valid)).not.toThrow();
    });

    it('should require origin and destination airports', () => {
      const invalid = { originAirport: 'LAX' };
      expect(() => CachedSearchParamsSchema.parse(invalid)).toThrow(z.ZodError);
    });

    it('should validate date format (YYYY-MM-DD)', () => {
      const validDate = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        startDate: '2024-06-01',
      };
      expect(() => CachedSearchParamsSchema.parse(validDate)).not.toThrow();

      const invalidDate = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        startDate: '06/01/2024',
      };
      expect(() => CachedSearchParamsSchema.parse(invalidDate)).toThrow(z.ZodError);

      const invalidFormat = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        startDate: '2024-6-1',
      };
      expect(() => CachedSearchParamsSchema.parse(invalidFormat)).toThrow(z.ZodError);
    });

    it('should validate take limits (min 10, max 1000)', () => {
      const valid = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        take: 100,
      };
      expect(() => CachedSearchParamsSchema.parse(valid)).not.toThrow();

      const tooSmall = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        take: 5,
      };
      expect(() => CachedSearchParamsSchema.parse(tooSmall)).toThrow(z.ZodError);

      const tooLarge = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        take: 1500,
      };
      expect(() => CachedSearchParamsSchema.parse(tooLarge)).toThrow(z.ZodError);
    });

    it('should validate carrier codes (2 characters)', () => {
      const valid = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        carriers: ['UA', 'NH'],
      };
      expect(() => CachedSearchParamsSchema.parse(valid)).not.toThrow();

      const invalid = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        carriers: ['UNITED'],
      };
      expect(() => CachedSearchParamsSchema.parse(invalid)).toThrow(z.ZodError);
    });

    it('should allow optional fields to be undefined', () => {
      const minimal = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
      };
      expect(() => CachedSearchParamsSchema.parse(minimal)).not.toThrow();

      const withOptionals = {
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        cabinClass: 'business' as const,
        onlyDirectFlights: true,
        includeTrips: true,
      };
      expect(() => CachedSearchParamsSchema.parse(withOptionals)).not.toThrow();
    });
  });

  describe('BulkAvailabilityParamsSchema', () => {
    it('should validate valid bulk availability params', () => {
      const valid = {
        source: 'united' as const,
        cabinClass: 'business' as const,
        startDate: '2024-06-01',
        endDate: '2024-06-30',
      };
      expect(() => BulkAvailabilityParamsSchema.parse(valid)).not.toThrow();
    });

    it('should require source', () => {
      const invalid = { cabinClass: 'business' };
      expect(() => BulkAvailabilityParamsSchema.parse(invalid)).toThrow(z.ZodError);
    });

    it('should validate region filters', () => {
      const valid = {
        source: 'united' as const,
        originRegion: 'North America',
        destinationRegion: 'Europe',
      };
      expect(() => BulkAvailabilityParamsSchema.parse(valid)).not.toThrow();
    });
  });

  describe('GetTripParamsSchema', () => {
    it('should validate valid trip params', () => {
      const valid = { id: 'trip-123' };
      expect(() => GetTripParamsSchema.parse(valid)).not.toThrow();
    });

    it('should require id', () => {
      expect(() => GetTripParamsSchema.parse({})).toThrow(z.ZodError);
    });
  });

  describe('GetRoutesParamsSchema', () => {
    it('should validate valid routes params', () => {
      const valid = { source: 'united' as const };
      expect(() => GetRoutesParamsSchema.parse(valid)).not.toThrow();
    });

    it('should require source', () => {
      expect(() => GetRoutesParamsSchema.parse({})).toThrow(z.ZodError);
    });
  });
});

describe('Availability Schemas', () => {
  describe('AvailabilitySegmentSchema', () => {
    it('should validate valid segment', () => {
      const valid = {
        flightNumber: 'UA 32',
        aircraft: 'Boeing 777-300ER',
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        departureTime: '2024-06-15T11:00:00Z',
        arrivalTime: '2024-06-16T15:30:00Z',
        fareClass: 'J',
        distance: 5458,
      };
      expect(() => AvailabilitySegmentSchema.parse(valid)).not.toThrow();
    });

    it('should require all segment fields', () => {
      const incomplete = {
        flightNumber: 'UA 32',
        originAirport: 'LAX',
      };
      expect(() => AvailabilitySegmentSchema.parse(incomplete)).toThrow(z.ZodError);
    });
  });

  describe('AvailabilityTripSchema', () => {
    it('should validate valid trip', () => {
      expect(() => AvailabilityTripSchema.parse(mockTripResponse)).not.toThrow();
    });

    it('should validate trip with multiple segments', () => {
      const multiSegment = {
        ...mockTripResponse,
        segments: [
          mockTripResponse.segments[0],
          { ...mockTripResponse.segments[0], flightNumber: 'UA 875' },
        ],
        stops: 1,
      };
      expect(() => AvailabilityTripSchema.parse(multiSegment)).not.toThrow();
    });

    it('should require all trip fields', () => {
      const incomplete = {
        segments: mockTripResponse.segments,
        duration: 690,
      };
      expect(() => AvailabilityTripSchema.parse(incomplete)).toThrow(z.ZodError);
    });
  });

  describe('AvailabilitySchema', () => {
    it('should validate valid availability', () => {
      expect(() => AvailabilitySchema.parse(mockAvailability1)).not.toThrow();
    });

    it('should allow nullable mileage costs and seats', () => {
      const withNulls = {
        ...mockAvailability1,
        JMileageCost: null,
        JRemainingSeats: null,
      };
      expect(() => AvailabilitySchema.parse(withNulls)).not.toThrow();
    });

    it('should require all cabin availability fields', () => {
      const incomplete = {
        id: 'avail-1',
        date: '2024-06-15',
        originAirport: 'LAX',
        destinationAirport: 'NRT',
        source: 'united',
      };
      expect(() => AvailabilitySchema.parse(incomplete)).toThrow(z.ZodError);
    });
  });
});

describe('Route Schema', () => {
  it('should validate valid route', () => {
    expect(() => RouteSchema.parse(mockRoutesResponse[0])).not.toThrow();
  });

  it('should require coordinates', () => {
    const incomplete = {
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      originCoordinates: { lat: 33.9416, lng: -118.4085 },
    };
    expect(() => RouteSchema.parse(incomplete)).toThrow(z.ZodError);
  });
});

describe('Response Schemas', () => {
  describe('CachedSearchResponseSchema', () => {
    it('should validate valid cached search response', () => {
      expect(() => CachedSearchResponseSchema.parse(mockCachedSearchResponse)).not.toThrow();
    });

    it('should allow optional cursor', () => {
      const withoutCursor = {
        data: [],
        count: 0,
        hasMore: false,
      };
      expect(() => CachedSearchResponseSchema.parse(withoutCursor)).not.toThrow();
    });

    it('should require data, count, and hasMore', () => {
      const incomplete = { data: [] };
      expect(() => CachedSearchResponseSchema.parse(incomplete)).toThrow(z.ZodError);
    });
  });

  describe('BulkAvailabilityResponseSchema', () => {
    it('should validate valid bulk availability response', () => {
      expect(() => BulkAvailabilityResponseSchema.parse(mockBulkAvailabilityResponse)).not.toThrow();
    });
  });

  describe('GetTripResponseSchema', () => {
    it('should validate valid trip response', () => {
      expect(() => GetTripResponseSchema.parse(mockTripResponse)).not.toThrow();
    });
  });

  describe('GetRoutesResponseSchema', () => {
    it('should validate valid routes response', () => {
      expect(() => GetRoutesResponseSchema.parse(mockRoutesResponse)).not.toThrow();
    });

    it('should validate empty routes array', () => {
      expect(() => GetRoutesResponseSchema.parse([])).not.toThrow();
    });
  });
});
