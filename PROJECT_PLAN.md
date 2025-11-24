# Seats.aero TypeScript SDK - Implementation Plan

## Overview
Building a TypeScript SDK for the Seats.aero Partner API that provides type-safe access to award travel availability data across 22 mileage programs.

## Technical Decisions
- **Module Format**: ESM only
- **Testing Framework**: Jest
- **Runtime Validation**: Zod (with inferred TypeScript types)
- **Package Manager**: npm

## 1. Project Foundation

### Setup
- Initialize npm package with TypeScript (ESM-only)
- Configure `tsconfig.json` for strict typing and ESM output
- Set up build tooling using `tsup` for bundling
- Configure `package.json` with proper exports, type definitions, and metadata

### Dependencies
- **Runtime**: `zod` (validation)
- **Dev**: `typescript`, `tsup`, `jest`, `@types/jest`, `eslint`, `prettier`, `husky`

## 2. Type System & Validation (Zod Schemas)

### Core Data Models
Define Zod schemas for all API models (types inferred via `z.infer<>`):

#### Availability Models
- **Availability** - Summary object containing:
  - Route info (origin/destination airports, source, date)
  - Per-cabin availability: `YAvailable`, `WAvailable`, `JAvailable`, `FAvailable`
  - Per-cabin direct flights: `YDirect`, `WDirect`, `JDirect`, `FDirect`
  - Per-cabin costs: `YMileageCost`, `WMileageCost`, `JMileageCost`, `FMileageCost`
  - Per-cabin seats: `YRemainingSeats`, `WRemainingSeats`, `JRemainingSeats`, `FRemainingSeats`
  - Per-cabin airlines: `YAirlines`, `WAirlines`, `JAirlines`, `FAirlines`

- **AvailabilityTrip** - Specific cabin/flight combination:
  - Trip segments array
  - Booking links
  - Duration, stops, distance
  - Mileage cost and taxes
  - Remaining seats
  - Revalidation ID

- **AvailabilitySegment** - Individual flight leg:
  - Flight number, aircraft type
  - Origin/destination airports
  - Departure/arrival times (local)
  - Fare class, distance

#### Supporting Models
- **Route** - Origin/destination with coordinates
- **BookingLink** - Label, URL, primary flag
- **Coordinates** - Latitude/longitude

#### Request/Response Schemas
- `CachedSearchRequest` / `CachedSearchResponse`
- `BulkAvailabilityRequest` / `BulkAvailabilityResponse`
- `GetTripRequest` / `GetTripResponse`
- `GetRoutesRequest` / `GetRoutesResponse`

#### Enums & Constants
- **Source** - 22 mileage programs:
  - `eurobonus`, `virginatlantic`, `aeromexico`, `american`, `delta`, `etihad`, `united`, `emirates`, `aeroplan`, `alaska`, `velocity`, `qantas`, `connectmiles`, `azul`, `smiles`, `flyingblue`, `jetblue`, `qatar`, `turkish`, `singapore`, `ethiopian`, `saudia`
- **CabinClass** - `economy`, `premium`, `business`, `first`
- **OrderBy** - `''` (default), `'lowest_mileage'`

## 3. Core SDK Client

### SeatsAeroClient Class

```typescript
class SeatsAeroClient {
  constructor(config: {
    apiKey: string;
    baseUrl?: string; // defaults to 'https://seats.aero/partnerapi'
    timeout?: number;
  })
}
```

### Features
- HTTP client using native `fetch` API
- Automatic `Partner-Authorization` header injection
- Centralized error handling with custom error classes:
  - `SeatsAeroAuthError` (401)
  - `SeatsAeroNotFoundError` (404)
  - `SeatsAeroRateLimitError` (429)
  - `SeatsAeroServerError` (5xx)
  - `SeatsAeroValidationError` (Zod validation failures)
- Request/response interceptors for Zod validation
- Automatic retry logic with exponential backoff (configurable)
- Request timeout handling

## 4. API Methods (4 Endpoints)

### Cached Search
```typescript
cachedSearch(params: {
  originAirport: string;
  destinationAirport: string;
  cabinClass?: CabinClass;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  departureDate?: string; // YYYY-MM-DD
  cursor?: number;
  skip?: number;
  take?: number; // 10-1000
  orderBy?: OrderBy;
  includeTrios?: boolean;
  onlyDirectFlights?: boolean;
  carriers?: string; // 2-char code
}): Promise<CachedSearchResponse>
```

### Bulk Availability
```typescript
bulkAvailability(params: {
  source: Source;
  cabinClass?: CabinClass;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  originRegion?: string;
  destinationRegion?: string;
  take?: number; // 10-1000
  skip?: number;
  cursor?: number;
}): Promise<BulkAvailabilityResponse>
```

### Get Trip
```typescript
getTrip(id: string): Promise<Trip>
```

### Get Routes
```typescript
getRoutes(source: Source): Promise<Route[]>
```

### Pagination Helpers
- Response types include `hasMore`, `cursor`, `count` fields
- Helper methods for cursor-based pagination

## 5. Testing with Jest (>80% coverage goal)

### Test Structure
```
tests/
├── unit/
│   ├── client.test.ts
│   ├── cachedSearch.test.ts
│   ├── bulkAvailability.test.ts
│   ├── getTrip.test.ts
│   ├── getRoutes.test.ts
│   ├── errors.test.ts
│   └── validation.test.ts
├── integration/
│   └── api.test.ts (optional, requires real API key)
└── __mocks__/
    └── responses.ts
```

### Test Coverage
- Unit tests for each API method with mocked responses
- Schema validation tests (valid/invalid data)
- Error handling tests:
  - 401 Unauthorized
  - 404 Not Found
  - 429 Rate Limit
  - 500 Server Error
  - Network errors
  - Timeout errors
- Pagination logic tests
- Retry logic tests
- Integration tests (optional, requires real API key in env)

### Mocking
- Use MSW (Mock Service Worker) for HTTP mocking
- Create realistic mock responses based on API documentation

## 6. Developer Experience

### Documentation
- **README.md**:
  - Installation instructions
  - Quick start example
  - Authentication setup
  - Usage examples for each method
  - Pagination examples
  - Error handling examples
  - Rate limiting notes (1,000 calls/day for Pro users)
  - Link to full API docs

- **TSDoc Comments**:
  - All public methods and types
  - Parameter descriptions
  - Return type descriptions
  - Example usage in comments

- **TypeDoc**:
  - Auto-generated API documentation
  - Published to GitHub Pages or docs site

### Examples Directory
```
examples/
├── basic-search.ts
├── pagination.ts
├── bulk-availability.ts
├── error-handling.ts
└── README.md
```

### Type Exports
Export all types for consumer use:
```typescript
export type {
  Availability,
  AvailabilityTrip,
  AvailabilitySegment,
  Route,
  CachedSearchRequest,
  CachedSearchResponse,
  // ... all types
}
export { CabinClass, Source, OrderBy } // enums
export { SeatsAeroClient } // main client
```

## 7. Code Quality & Tooling

### Linting & Formatting
- **ESLint**: TypeScript-specific rules, strict mode
- **Prettier**: Consistent code formatting
- Configuration files:
  - `.eslintrc.json`
  - `.prettierrc`
  - `.prettierignore`

### Git Hooks (Husky)
- Pre-commit:
  - Run ESLint
  - Run Prettier
  - Type check with `tsc --noEmit`
- Pre-push:
  - Run all tests
  - Build check

### CI/CD (GitHub Actions)
```yaml
# .github/workflows/ci.yml
- Checkout code
- Install dependencies
- Run linter
- Run type check
- Run tests with coverage
- Build package
- Upload coverage to Codecov
```

### Version Management
- Use Changesets for semantic versioning
- Automated changelog generation
- Conventional commits

## 8. Package Publishing Prep

### package.json Configuration
```json
{
  "name": "@yourusername/seats-aero-client",
  "version": "0.1.0",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": ["dist", "README.md", "LICENSE"],
  "engines": {
    "node": ">=18"
  }
}
```

### Files to Include
- `.npmignore` - Exclude tests, examples, config files
- `LICENSE` - MIT suggested
- `CHANGELOG.md` - Auto-generated via Changesets
- Type definitions (`.d.ts` files)

### Publishing Checklist
1. Run full test suite
2. Build package
3. Test package locally with `npm pack`
4. Verify bundle size
5. Publish to npm

## API Coverage

### Supported Endpoints (4/5)
✅ Cached Search (GET `/partnerapi/search`)
✅ Bulk Availability (GET `/partnerapi/availability`)
✅ Get Trips (GET `/partnerapi/trips/{id}`)
✅ Get Routes (GET `/partnerapi/routes`)
❌ Live Search (POST `/partnerapi/live`) - Commercial only, not available for Pro users

## Project Structure

```
seats-aero-client-package/
├── src/
│   ├── index.ts                 # Main entry point
│   ├── client.ts                # SeatsAeroClient class
│   ├── schemas/
│   │   ├── index.ts
│   │   ├── availability.ts      # Availability schemas
│   │   ├── trip.ts              # Trip schemas
│   │   ├── route.ts             # Route schemas
│   │   ├── common.ts            # Shared schemas
│   │   └── enums.ts             # Source, CabinClass, etc.
│   ├── types/
│   │   └── index.ts             # Exported type definitions
│   ├── errors/
│   │   └── index.ts             # Custom error classes
│   └── utils/
│       ├── http.ts              # HTTP utilities
│       └── retry.ts             # Retry logic
├── tests/
│   ├── unit/
│   ├── integration/
│   └── __mocks__/
├── examples/
├── docs/
├── .github/
│   └── workflows/
│       └── ci.yml
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── jest.config.js
├── .eslintrc.json
├── .prettierrc
├── .gitignore
├── .npmignore
├── LICENSE
├── README.md
├── CHANGELOG.md
└── PROJECT_PLAN.md (this file)
```

## References

- [Seats.aero API Documentation](https://developers.seats.aero/reference/getting-started-p)
- [API Concepts](https://developers.seats.aero/reference/concepts-copy)
- [Go SDK Reference](https://pkg.go.dev/github.com/denverquane/seats-aero-go/seats_aero)
- [Existing MCP Server Implementation](https://github.com/gavgrego/seats.aero-mcp-server)

## Success Criteria

1. ✅ All 4 available API endpoints implemented
2. ✅ Strict TypeScript types (no `any`)
3. ✅ Runtime validation with Zod
4. ✅ >80% test coverage
5. ✅ Comprehensive documentation
6. ✅ Published to npm
7. ✅ Clean, maintainable code structure
