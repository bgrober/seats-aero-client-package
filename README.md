# @briangrober/seats-aero-client

[![npm version](https://img.shields.io/npm/v/@briangrober/seats-aero-client.svg)](https://www.npmjs.com/package/@briangrober/seats-aero-client)
[![Build Status](https://img.shields.io/github/workflow/status/briangrober/seats-aero-client-package/CI)](https://github.com/briangrober/seats-aero-client-package/actions)
[![Coverage](https://img.shields.io/codecov/c/github/briangrober/seats-aero-client-package)](https://codecov.io/gh/briangrober/seats-aero-client-package)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Official TypeScript SDK for the [Seats.aero](https://seats.aero) Partner API

Search for airline award availability across 22+ mileage programs with full TypeScript support, runtime validation, and comprehensive error handling.

## Features

- ✅ **Full TypeScript support** with strict types and IntelliSense
- ✅ **Runtime validation** with Zod for type safety
- ✅ **All 4 API endpoints** (Cached Search, Bulk Availability, Get Trip, Get Routes)
- ✅ **Automatic retry** with exponential backoff for transient failures
- ✅ **Comprehensive error handling** with specific error types
- ✅ **ESM support** for modern JavaScript projects
- ✅ **>80% test coverage** for reliability
- ✅ **Zero dependencies** (except Zod for validation)

## Installation

```bash
npm install @briangrober/seats-aero-client
```

## Requirements

- **Node.js** >= 18
- **Seats.aero Pro API key** - [Get your API key](https://seats.aero/partner-api)

## Quick Start

```typescript
import { SeatsAeroClient } from '@briangrober/seats-aero-client';

// Initialize the client
const client = new SeatsAeroClient({
  apiKey: process.env.SEATS_API_KEY!,
});

// Search for business class flights LAX -> NRT
const results = await client.cachedSearch({
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  cabinClass: 'business',
  startDate: '2024-06-01',
  endDate: '2024-06-30',
});

console.log(`Found ${results.count} results`);

// Process availability data
for (const availability of results.data) {
  if (availability.JAvailable) {
    console.log(`Business class available on ${availability.date}`);
    console.log(`Mileage cost: ${availability.JMileageCost}`);
    console.log(`Airlines: ${availability.JAirlines.join(', ')}`);
  }
}

// Get bulk availability for United MileagePlus
const bulkResults = await client.bulkAvailability({
  source: 'united',
  cabinClass: 'business',
  startDate: '2024-06-01',
  endDate: '2024-06-30',
  take: 100,
});

// Get trip details
const trip = await client.getTrip('trip-revalidation-id');
console.log(`Trip duration: ${trip.duration} minutes`);
console.log(`Stops: ${trip.stops}`);

// Get all routes for a mileage program
const routes = await client.getRoutes('united');
console.log(`Found ${routes.length} routes`);
```

## Authentication

To use this SDK, you need a Seats.aero Pro API key.

1. Sign up for a [Seats.aero Pro account](https://seats.aero/pricing)
2. Navigate to [API Settings](https://seats.aero/partner-api)
3. Generate your API key
4. Store it securely in your environment variables

```bash
# .env
SEATS_API_KEY=your-api-key-here
```

## API Methods

### `cachedSearch(params)`

Search for award availability using cached data. This endpoint returns availability data from Seats.aero's regularly updated cache and is very fast.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `originAirport` | `string` | Yes | IATA airport code (e.g., 'LAX') |
| `destinationAirport` | `string` | Yes | IATA airport code (e.g., 'NRT') |
| `cabinClass` | `'economy' \| 'premium' \| 'business' \| 'first'` | No | Filter by cabin class |
| `startDate` | `string` | No | Start date in YYYY-MM-DD format |
| `endDate` | `string` | No | End date in YYYY-MM-DD format |
| `departureDate` | `string` | No | Specific departure date in YYYY-MM-DD format |
| `cursor` | `number` | No | Pagination cursor from previous response |
| `skip` | `number` | No | Number of results to skip |
| `take` | `number` | No | Number of results to return (10-1000, default varies) |
| `orderBy` | `'lowest_mileage' \| ''` | No | Sort order for results |
| `includeTrips` | `boolean` | No | Include trip details in response |
| `onlyDirectFlights` | `boolean` | No | Filter to only show direct flights |
| `carriers` | `string[]` | No | Array of 2-letter airline codes to filter by |

**Example:**

```typescript
const results = await client.cachedSearch({
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  cabinClass: 'business',
  startDate: '2024-06-01',
  endDate: '2024-06-30',
  onlyDirectFlights: true,
  carriers: ['NH', 'UA'], // ANA and United only
});
```

### `bulkAvailability(params)`

Get bulk availability data across multiple routes for a specific mileage program. Useful for building award calendars or finding deals across an entire network.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `source` | `Source` | Yes | Mileage program (see supported sources below) |
| `cabinClass` | `'economy' \| 'premium' \| 'business' \| 'first'` | No | Filter by cabin class |
| `startDate` | `string` | No | Start date in YYYY-MM-DD format |
| `endDate` | `string` | No | End date in YYYY-MM-DD format |
| `originRegion` | `string` | No | Filter by origin region |
| `destinationRegion` | `string` | No | Filter by destination region |
| `take` | `number` | No | Number of results to return (10-1000) |
| `skip` | `number` | No | Number of results to skip |
| `cursor` | `number` | No | Pagination cursor from previous response |

**Example:**

```typescript
// Get all United MileagePlus business class availability
const results = await client.bulkAvailability({
  source: 'united',
  cabinClass: 'business',
  startDate: '2024-06-01',
  endDate: '2024-06-30',
  take: 100,
});

// Filter by region
const europeResults = await client.bulkAvailability({
  source: 'united',
  originRegion: 'North America',
  destinationRegion: 'Europe',
  cabinClass: 'business',
});
```

### `getTrip(id)`

Get detailed information about a specific trip, including all segments, mileage costs, taxes, and booking links.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` | Yes | Trip revalidation ID from availability results |

**Example:**

```typescript
const trip = await client.getTrip('trip-revalidation-id');

console.log(`Duration: ${trip.duration} minutes`);
console.log(`Stops: ${trip.stops}`);
console.log(`Mileage cost: ${trip.mileageCost}`);
console.log(`Taxes: $${trip.taxes}`);

// Access segments
for (const segment of trip.segments) {
  console.log(`${segment.flightNumber}: ${segment.originAirport} -> ${segment.destinationAirport}`);
  console.log(`Departs: ${segment.departureTime}`);
  console.log(`Aircraft: ${segment.aircraft}`);
}

// Get booking links
for (const link of trip.bookingLinks) {
  console.log(`Book on ${link.source}: ${link.url}`);
}
```

### `getRoutes(source)`

Get all available routes (origin-destination pairs) tracked for a specific mileage program.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `source` | `Source` | Yes | Mileage program identifier |

**Example:**

```typescript
const routes = await client.getRoutes('united');

console.log(`Found ${routes.length} routes`);

// Find routes from a specific airport
const laxRoutes = routes.filter(r => r.originAirport === 'LAX');
console.log(`Routes from LAX: ${laxRoutes.length}`);
```

## Supported Mileage Programs

The following mileage programs are supported:

| Program | Code |
|---------|------|
| SAS EuroBonus | `eurobonus` |
| Virgin Atlantic | `virginatlantic` |
| Aeromexico | `aeromexico` |
| American AAdvantage | `american` |
| Delta SkyMiles | `delta` |
| Etihad Guest | `etihad` |
| United MileagePlus | `united` |
| Emirates Skywards | `emirates` |
| Air Canada Aeroplan | `aeroplan` |
| Alaska Mileage Plan | `alaska` |
| Virgin Australia Velocity | `velocity` |
| Qantas Frequent Flyer | `qantas` |
| Copa ConnectMiles | `connectmiles` |
| Azul TudoAzul | `azul` |
| GOL Smiles | `smiles` |
| Air France-KLM Flying Blue | `flyingblue` |
| JetBlue TrueBlue | `jetblue` |
| Qatar Privilege Club | `qatar` |
| Turkish Miles&Smiles | `turkish` |
| Singapore KrisFlyer | `singapore` |
| Ethiopian ShebaMiles | `ethiopian` |
| Saudia Alfursan | `saudia` |

## Error Handling

The SDK provides specific error classes for different failure scenarios:

```typescript
import {
  SeatsAeroError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
  SeatsAeroRateLimitError,
  SeatsAeroServerError,
  SeatsAeroValidationError,
  SeatsAeroNetworkError,
} from '@briangrober/seats-aero-client';

try {
  const results = await client.cachedSearch({
    originAirport: 'LAX',
    destinationAirport: 'NRT',
    cabinClass: 'business',
  });
} catch (error) {
  if (error instanceof SeatsAeroAuthError) {
    console.error('Authentication failed. Check your API key.');
  } else if (error instanceof SeatsAeroRateLimitError) {
    console.error('Rate limit exceeded. Try again later.');
    console.error(`Retry after: ${error.retryAfter} seconds`);
  } else if (error instanceof SeatsAeroValidationError) {
    console.error('Validation error:', error.validationErrors);
  } else if (error instanceof SeatsAeroNotFoundError) {
    console.error('Resource not found');
  } else if (error instanceof SeatsAeroServerError) {
    console.error('Server error:', error.statusCode);
  } else if (error instanceof SeatsAeroNetworkError) {
    console.error('Network error. Check your connection.');
  } else if (error instanceof SeatsAeroError) {
    console.error('General API error:', error.message);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

**Error Types:**

- **`SeatsAeroAuthError`** - Authentication failed (401)
- **`SeatsAeroNotFoundError`** - Resource not found (404)
- **`SeatsAeroRateLimitError`** - Rate limit exceeded (429)
- **`SeatsAeroServerError`** - Server error (5xx)
- **`SeatsAeroValidationError`** - Request or response validation failed
- **`SeatsAeroNetworkError`** - Network/timeout error
- **`SeatsAeroError`** - Base error class for all other errors

## Pagination

The API uses cursor-based pagination for efficient data retrieval:

```typescript
let cursor: number | undefined;
let hasMore = true;

while (hasMore) {
  const results = await client.cachedSearch({
    originAirport: 'LAX',
    destinationAirport: 'NRT',
    cabinClass: 'business',
    cursor,
    take: 100,
  });

  // Process results
  for (const availability of results.data) {
    console.log(availability.date);
  }

  // Update pagination state
  hasMore = results.hasMore;
  cursor = results.cursor;
}
```

## Rate Limiting

**Important:** Seats.aero Pro users are limited to **1,000 API calls per day**. The SDK will throw a `SeatsAeroRateLimitError` when you exceed this limit.

Best practices:
- Cache results when possible
- Use pagination to retrieve data efficiently
- Monitor your usage in the Seats.aero dashboard
- Implement retry logic with exponential backoff (built-in to the SDK)

## TypeScript Types

All request parameters and response types are fully typed:

```typescript
import type {
  CachedSearchParams,
  CachedSearchResponse,
  BulkAvailabilityParams,
  BulkAvailabilityResponse,
  AvailabilityTrip,
  Availability,
  Route,
  Source,
  CabinClass,
} from '@briangrober/seats-aero-client';

// Use types in your code
const params: CachedSearchParams = {
  originAirport: 'LAX',
  destinationAirport: 'NRT',
  cabinClass: 'business',
};

const results: CachedSearchResponse = await client.cachedSearch(params);
```

## Advanced Configuration

### Custom Timeout

```typescript
const client = new SeatsAeroClient({
  apiKey: process.env.SEATS_API_KEY!,
  timeout: 60000, // 60 seconds (default is 30 seconds)
});
```

### Custom Retry Configuration

```typescript
const client = new SeatsAeroClient({
  apiKey: process.env.SEATS_API_KEY!,
  retryConfig: {
    maxRetries: 5,        // Maximum number of retries (default: 3)
    initialDelay: 2000,   // Initial delay in ms (default: 1000)
    maxDelay: 30000,      // Maximum delay in ms (default: 10000)
    factor: 2,            // Exponential backoff factor (default: 2)
  },
});
```

### Custom Base URL

```typescript
const client = new SeatsAeroClient({
  apiKey: process.env.SEATS_API_KEY!,
  baseUrl: 'https://custom-proxy.example.com/api',
});
```

## Examples

See the [examples](./examples) directory for complete, runnable examples:

- [Basic Search](./examples/basic-search.ts) - Simple search example
- [Pagination](./examples/pagination.ts) - Cursor-based pagination
- [Bulk Availability](./examples/bulk-availability.ts) - Bulk data retrieval
- [Error Handling](./examples/error-handling.ts) - Comprehensive error handling
- [Get Trip Details](./examples/get-trip-details.ts) - Trip and route information

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

## License

MIT License - see the [LICENSE](LICENSE) file for details

## Links

- [Seats.aero Website](https://seats.aero)
- [API Documentation](https://seats.aero/partner-api)
- [GitHub Repository](https://github.com/briangrober/seats-aero-client-package)
- [npm Package](https://www.npmjs.com/package/@briangrober/seats-aero-client)
- [Report Issues](https://github.com/briangrober/seats-aero-client-package/issues)

## Acknowledgments

This is an unofficial SDK for the Seats.aero Partner API. Seats.aero is a trademark of Seats.aero Inc.

---

Made with ❤️ by [Brian Grober](https://github.com/briangrober)
