# Seats.aero SDK Examples

This directory contains comprehensive examples demonstrating how to use the @briangrober/seats-aero-client SDK.

## Prerequisites

Before running the examples, make sure you have:

1. **Node.js** >= 18 installed
2. A **Seats.aero Pro API key** from [seats.aero/partner-api](https://seats.aero/partner-api)
3. **Dependencies installed** in the parent directory

## Setup

### 1. Install Dependencies

From the project root directory:

```bash
npm install
```

### 2. Configure API Key

Create a `.env` file in the project root (or export the environment variable):

```bash
# .env
SEATS_API_KEY=your-api-key-here
```

Or export it directly:

```bash
export SEATS_API_KEY=your-api-key-here
```

**Important:** Never commit your `.env` file or API key to version control!

### 3. Build the SDK

Before running examples, build the SDK:

```bash
npm run build
```

## Running Examples

You can run examples using `tsx` (recommended) or `ts-node`:

### Using tsx (recommended)

```bash
# Install tsx globally or use npx
npm install -g tsx

# Run an example
tsx examples/basic-search.ts
```

### Using npx

```bash
npx tsx examples/basic-search.ts
```

### Using ts-node

```bash
npm install -g ts-node

ts-node examples/basic-search.ts
```

## Available Examples

### 1. Basic Search ([basic-search.ts](./basic-search.ts))

Simple example showing how to search for award availability.

```bash
npx tsx examples/basic-search.ts
```

**What it demonstrates:**
- Initializing the client
- Performing a basic cached search
- Filtering by cabin class and date range
- Processing and displaying results
- Checking availability for different cabin classes

### 2. Pagination ([pagination.ts](./pagination.ts))

Complete example of cursor-based pagination.

```bash
npx tsx examples/pagination.ts
```

**What it demonstrates:**
- Paginating through large result sets
- Using cursors to fetch subsequent pages
- Tracking pagination state
- Aggregating results across pages
- Analyzing collected data

### 3. Bulk Availability ([bulk-availability.ts](./bulk-availability.ts))

Shows how to retrieve bulk availability across all routes for a mileage program.

```bash
npx tsx examples/bulk-availability.ts
```

**What it demonstrates:**
- Fetching bulk availability data
- Filtering by region
- Analyzing routes and destinations
- Finding best deals
- Comparing availability across programs

### 4. Error Handling ([error-handling.ts](./error-handling.ts))

Comprehensive error handling for all error types.

```bash
npx tsx examples/error-handling.ts
```

**What it demonstrates:**
- Handling authentication errors
- Validation error processing
- Rate limit handling
- Network error recovery
- Server error handling
- Graceful degradation
- Custom retry configuration

### 5. Get Trip Details ([get-trip-details.ts](./get-trip-details.ts))

Examples of fetching trip details and exploring routes.

```bash
npx tsx examples/get-trip-details.ts
```

**What it demonstrates:**
- Getting detailed trip information
- Accessing segment details
- Exploring available routes
- Comparing routes across programs
- Route planning and analysis

## Example Output

### Basic Search Example Output

```
Searching for business class flights from LAX to NRT...

Found 45 total results
Showing 45 results

Date: 2024-06-01
Route: LAX -> NRT
Source: united
✅ Business class available!
   Mileage cost: 75,000 miles
   Remaining seats: 4
   Direct: Yes
   Airlines: UA
---
...
```

### Pagination Example Output

```
Fetching all business class availability from SFO to Tokyo...

Fetching page 1...
  Retrieved 100 results
  Total count: 342
  Progress: 100 / 342 results
  Next cursor: 100

Fetching page 2...
  Retrieved 100 results
  Total count: 342
  Progress: 200 / 342 results
...
```

## Common Issues

### API Key Not Found

```
Error: API key is required
```

**Solution:** Make sure you've set the `SEATS_API_KEY` environment variable or created a `.env` file.

### Module Not Found

```
Error: Cannot find module '@briangrober/seats-aero-client'
```

**Solution:** Build the SDK first:

```bash
npm run build
```

### Rate Limit Exceeded

```
SeatsAeroRateLimitError: Rate limit exceeded. Pro users are limited to 1,000 calls per day.
```

**Solution:**
- Wait until your rate limit resets (daily limit)
- Implement caching to reduce API calls
- Use pagination efficiently
- Check your usage in the Seats.aero dashboard

### TypeScript Errors

If you get TypeScript compilation errors:

```bash
# Make sure TypeScript is installed
npm install -g typescript

# Or use tsx which handles TypeScript automatically
npx tsx examples/basic-search.ts
```

## Best Practices

### 1. Rate Limiting

Be mindful of the 1,000 calls/day limit:

```typescript
// Add delays between requests
await new Promise(resolve => setTimeout(resolve, 1000));
```

### 2. Error Handling

Always wrap API calls in try-catch blocks:

```typescript
try {
  const results = await client.cachedSearch({...});
} catch (error) {
  if (error instanceof SeatsAeroRateLimitError) {
    // Handle rate limit
  }
  // Handle other errors
}
```

### 3. Pagination

Use pagination to efficiently retrieve large datasets:

```typescript
let cursor: number | undefined;
let hasMore = true;

while (hasMore) {
  const results = await client.cachedSearch({
    ...params,
    cursor,
  });

  hasMore = results.hasMore;
  cursor = results.cursor;
}
```

### 4. Caching

Cache results to avoid unnecessary API calls:

```typescript
const cache = new Map();

function getCached(key: string) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < 3600000) {
    return cached.data;
  }
  return null;
}
```

## Modifying Examples

Feel free to modify these examples for your own use cases:

1. Change airports, dates, and cabin classes
2. Add additional filtering logic
3. Integrate with your own application
4. Save results to a database or file
5. Build visualization tools on top of the data

## Resources

- [Main README](../README.md) - Full SDK documentation
- [API Documentation](https://seats.aero/partner-api) - Official Seats.aero API docs
- [TypeScript Documentation](https://www.typescriptlang.org/docs/) - Learn TypeScript
- [Seats.aero Website](https://seats.aero) - Learn about Seats.aero

## Getting Help

If you encounter issues:

1. Check the [main README](../README.md) for detailed API documentation
2. Review the [error handling example](./error-handling.ts)
3. [Open an issue](https://github.com/briangrober/seats-aero-client-package/issues) on GitHub
4. Check the [Seats.aero documentation](https://seats.aero/partner-api)

## Contributing Examples

Have a useful example to share? Contributions are welcome!

1. Fork the repository
2. Add your example to this directory
3. Update this README with documentation
4. Submit a pull request

## License

These examples are provided under the same MIT License as the main package.
