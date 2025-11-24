/**
 * Mock API responses for testing
 * Contains realistic sample data for all Seats.aero API endpoints
 */

import type {
  CachedSearchResponse,
  BulkAvailabilityResponse,
  AvailabilityTrip,
  Route,
  Availability,
} from '../../src/schemas';

/**
 * Mock availability object with business class available
 */
export const mockAvailability1: Availability = {
  id: 'avail-1',
  date: '2024-06-15',
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  source: 'united',
  YAvailable: true,
  YDirect: false,
  YMileageCost: 35000,
  YRemainingSeats: 4,
  YAirlines: ['UA', 'NH'],
  WAvailable: false,
  WDirect: false,
  WMileageCost: null,
  WRemainingSeats: null,
  WAirlines: [],
  JAvailable: true,
  JDirect: true,
  JMileageCost: 80000,
  JRemainingSeats: 2,
  JAirlines: ['UA'],
  FAvailable: false,
  FDirect: false,
  FMileageCost: null,
  FRemainingSeats: null,
  FAirlines: [],
};

/**
 * Mock availability object with first class available
 */
export const mockAvailability2: Availability = {
  id: 'avail-2',
  date: '2024-06-20',
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  source: 'united',
  YAvailable: true,
  YDirect: false,
  YMileageCost: 35000,
  YRemainingSeats: 9,
  YAirlines: ['UA', 'NH', 'AC'],
  WAvailable: true,
  WDirect: false,
  WMileageCost: 50000,
  WRemainingSeats: 3,
  WAirlines: ['UA'],
  JAvailable: true,
  JDirect: false,
  JMileageCost: 85000,
  JRemainingSeats: 1,
  JAirlines: ['NH'],
  FAvailable: true,
  FDirect: false,
  FMileageCost: 120000,
  FRemainingSeats: 1,
  FAirlines: ['NH'],
};

/**
 * Mock availability object with economy only
 */
export const mockAvailability3: Availability = {
  id: 'avail-3',
  date: '2024-06-25',
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  source: 'united',
  YAvailable: true,
  YDirect: false,
  YMileageCost: 35000,
  YRemainingSeats: 9,
  YAirlines: ['UA', 'AC'],
  WAvailable: false,
  WDirect: false,
  WMileageCost: null,
  WRemainingSeats: null,
  WAirlines: [],
  JAvailable: false,
  JDirect: false,
  JMileageCost: null,
  JRemainingSeats: null,
  JAirlines: [],
  FAvailable: false,
  FDirect: false,
  FMileageCost: null,
  FRemainingSeats: null,
  FAirlines: [],
};

/**
 * Mock cached search response
 */
export const mockCachedSearchResponse: CachedSearchResponse = {
  data: [mockAvailability1, mockAvailability2, mockAvailability3],
  count: 3,
  hasMore: true,
  cursor: 12345,
};

/**
 * Mock bulk availability response
 */
export const mockBulkAvailabilityResponse: BulkAvailabilityResponse = {
  data: [mockAvailability1, mockAvailability2],
  count: 2,
  hasMore: false,
};

/**
 * Mock trip response with segments
 */
export const mockTripResponse: AvailabilityTrip = {
  segments: [
    {
      flightNumber: 'UA 32',
      aircraft: 'Boeing 777-300ER',
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      departureTime: '2024-06-15T11:00:00Z',
      arrivalTime: '2024-06-16T15:30:00Z',
      fareClass: 'J',
      distance: 5458,
    },
  ],
  duration: 690,
  stops: 0,
  mileageCost: 80000,
  taxes: 89.5,
  remainingSeats: 2,
  bookingLinks: [
    {
      label: 'United Airlines',
      link: 'https://www.united.com/book',
      primary: true,
    },
    {
      label: 'ANA',
      link: 'https://www.ana.co.jp/book',
      primary: false,
    },
  ],
  revalidationId: 'trip-id-123',
};

/**
 * Mock trip response with multiple segments (connecting flight)
 */
export const mockMultiSegmentTripResponse: AvailabilityTrip = {
  segments: [
    {
      flightNumber: 'UA 1234',
      aircraft: 'Boeing 737-800',
      originAirport: 'LAX',
      destinationAirport: 'SFO',
      departureTime: '2024-06-15T08:00:00Z',
      arrivalTime: '2024-06-15T09:30:00Z',
      fareClass: 'J',
      distance: 337,
    },
    {
      flightNumber: 'UA 875',
      aircraft: 'Boeing 777-300ER',
      originAirport: 'SFO',
      destinationAirport: 'NRT',
      departureTime: '2024-06-15T12:00:00Z',
      arrivalTime: '2024-06-16T16:30:00Z',
      fareClass: 'J',
      distance: 5121,
    },
  ],
  duration: 810,
  stops: 1,
  mileageCost: 85000,
  taxes: 95.0,
  remainingSeats: 1,
  bookingLinks: [
    {
      label: 'United Airlines',
      link: 'https://www.united.com/book',
      primary: true,
    },
  ],
  revalidationId: 'trip-id-456',
};

/**
 * Mock routes response
 */
export const mockRoutesResponse: Route[] = [
  {
    originAirport: 'LAX',
    destinationAirport: 'NRT',
    originCoordinates: { lat: 33.9416, lng: -118.4085 },
    destinationCoordinates: { lat: 35.7647, lng: 140.3863 },
  },
  {
    originAirport: 'SFO',
    destinationAirport: 'NRT',
    originCoordinates: { lat: 37.6213, lng: -122.379 },
    destinationCoordinates: { lat: 35.7647, lng: 140.3863 },
  },
  {
    originAirport: 'JFK',
    destinationAirport: 'LHR',
    originCoordinates: { lat: 40.6413, lng: -73.7781 },
    destinationCoordinates: { lat: 51.47, lng: -0.4543 },
  },
];

/**
 * Mock error responses
 */
export const mockError401 = {
  error: 'Unauthorized',
  message: 'Invalid or missing API key',
  statusCode: 401,
};

export const mockError404 = {
  error: 'Not Found',
  message: 'The requested resource does not exist',
  statusCode: 404,
};

export const mockError429 = {
  error: 'Rate Limit Exceeded',
  message: 'Too many requests. Please try again later.',
  statusCode: 429,
  retryAfter: 60,
};

export const mockError500 = {
  error: 'Internal Server Error',
  message: 'An unexpected error occurred',
  statusCode: 500,
};

/**
 * Empty response for no results
 */
export const mockEmptySearchResponse: CachedSearchResponse = {
  data: [],
  count: 0,
  hasMore: false,
};

/**
 * Response with pagination
 */
export const mockPaginatedResponse: CachedSearchResponse = {
  data: [mockAvailability1],
  count: 1,
  hasMore: true,
  cursor: 67890,
};
