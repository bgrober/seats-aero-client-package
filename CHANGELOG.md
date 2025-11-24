# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-11-23

### Added

#### Core Features
- **TypeScript SDK for Seats.aero Partner API** - Full-featured client with strict typing and IntelliSense support
- **Runtime Validation** - Zod-based schema validation for all requests and responses
- **ESM Module Support** - Modern JavaScript module system with full type definitions

#### API Endpoints
- **Cached Search** (`cachedSearch`) - Search award availability using cached data
- **Bulk Availability** (`bulkAvailability`) - Retrieve bulk availability across multiple routes
- **Get Trip** (`getTrip`) - Fetch detailed trip information including segments and booking links
- **Get Routes** (`getRoutes`) - List all available routes for a mileage program

#### Error Handling
- **Comprehensive Error Classes** - Specific error types for different failure scenarios:
  - `SeatsAeroAuthError` - Authentication failures (401)
  - `SeatsAeroNotFoundError` - Resource not found (404)
  - `SeatsAeroRateLimitError` - Rate limit exceeded (429)
  - `SeatsAeroServerError` - Server errors (5xx)
  - `SeatsAeroValidationError` - Request/response validation failures
  - `SeatsAeroNetworkError` - Network and timeout errors
  - `SeatsAeroError` - Base error class

#### Reliability Features
- **Automatic Retry** - Exponential backoff for transient failures
- **Configurable Retry Logic** - Customizable retry parameters (max retries, delays, backoff factor)
- **Request Timeout** - Configurable timeout with 30-second default
- **Cursor-based Pagination** - Efficient data retrieval for large result sets

#### Developer Experience
- **100% TypeScript** - Written entirely in TypeScript with strict type checking
- **Zero Dependencies** - Only dependency is Zod for schema validation
- **Comprehensive Testing** - >98% test coverage across all modules
- **Full Type Exports** - All types, schemas, and interfaces exported for external use
- **Detailed JSDoc** - Complete documentation in code

#### Supported Mileage Programs (22+)
- SAS EuroBonus, Virgin Atlantic, Aeromexico, American AAdvantage, Delta SkyMiles
- Etihad Guest, United MileagePlus, Emirates Skywards, Air Canada Aeroplan
- Alaska Mileage Plan, Virgin Australia Velocity, Qantas Frequent Flyer
- Copa ConnectMiles, Azul TudoAzul, GOL Smiles, Air France-KLM Flying Blue
- JetBlue TrueBlue, Qatar Privilege Club, Turkish Miles&Smiles
- Singapore KrisFlyer, Ethiopian ShebaMiles, Saudia Alfursan

#### Configuration Options
- Custom base URL support for proxies or testing
- Configurable timeout settings
- Customizable retry configuration
- TypeScript strict mode compliance

#### Documentation
- Comprehensive README with usage examples
- Detailed API method documentation
- Error handling guide
- Pagination examples
- TypeScript type usage guide
- Contributing guidelines
- Five complete runnable examples in `/examples` directory

### Technical Details
- **Build System**: tsup for efficient ESM bundling
- **Testing**: Jest with ts-jest for TypeScript support
- **Linting**: ESLint with TypeScript parser
- **Formatting**: Prettier for consistent code style
- **Git Hooks**: Husky for pre-commit validation
- **Node.js**: Requires Node.js >= 18

[0.1.0]: https://github.com/briangrober/seats-aero-client-package/releases/tag/v0.1.0
