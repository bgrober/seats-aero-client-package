/**
 * Error Handling Example
 *
 * This example demonstrates comprehensive error handling for all
 * error types that can be thrown by the Seats.aero SDK.
 */

import {
  SeatsAeroClient,
  SeatsAeroError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
  SeatsAeroRateLimitError,
  SeatsAeroServerError,
  SeatsAeroValidationError,
  SeatsAeroNetworkError,
} from '@briangrober/seats-aero-client';

async function searchWithErrorHandling() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
    timeout: 30000, // 30 second timeout
  });

  console.log('Example 1: Handling search errors\n');

  try {
    const results = await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      cabinClass: 'business',
      startDate: '2024-06-01',
      endDate: '2024-06-30',
    });

    console.log(`✅ Search successful: ${results.count} results found`);

  } catch (error) {
    handleError(error);
  }
}

async function testAuthenticationError() {
  console.log('\n\nExample 2: Authentication Error\n');

  // Create client with invalid API key
  const client = new SeatsAeroClient({
    apiKey: 'invalid-api-key',
  });

  try {
    await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
    });
  } catch (error) {
    handleError(error);
  }
}

async function testValidationError() {
  console.log('\n\nExample 3: Validation Error\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  try {
    // Invalid date format will trigger validation error
    await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      startDate: '06/01/2024', // Wrong format! Should be YYYY-MM-DD
    } as any);
  } catch (error) {
    handleError(error);
  }
}

async function testNotFoundError() {
  console.log('\n\nExample 4: Not Found Error\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  try {
    // Try to get a trip that doesn't exist
    await client.getTrip('non-existent-trip-id');
  } catch (error) {
    handleError(error);
  }
}

async function testRateLimitError() {
  console.log('\n\nExample 5: Rate Limit Handling\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  try {
    // Make many requests in quick succession
    // (In practice, you should implement proper rate limiting)
    console.log('Making multiple rapid requests...');

    for (let i = 0; i < 5; i++) {
      await client.cachedSearch({
        originAirport: 'LAX',
        destinationAirport: 'NRT',
      });
      console.log(`Request ${i + 1} completed`);
    }

  } catch (error) {
    handleError(error);
  }
}

async function testNetworkError() {
  console.log('\n\nExample 6: Network/Timeout Error\n');

  // Create client with very short timeout
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
    timeout: 1, // 1ms timeout - will almost certainly fail
  });

  try {
    await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
    });
  } catch (error) {
    handleError(error);
  }
}

async function testRetryWithExponentialBackoff() {
  console.log('\n\nExample 7: Custom Retry Logic\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
    retryConfig: {
      maxRetries: 5,
      initialDelay: 2000,
      maxDelay: 30000,
      factor: 2,
    },
  });

  try {
    console.log('Attempting search with custom retry configuration...');

    const results = await client.cachedSearch({
      originAirport: 'JFK',
      destinationAirport: 'LHR',
      cabinClass: 'business',
    });

    console.log(`✅ Search successful: ${results.count} results`);

  } catch (error) {
    handleError(error);
  }
}

async function testBulkErrorHandling() {
  console.log('\n\nExample 8: Bulk Operations Error Handling\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  try {
    // Invalid source will cause validation error
    await client.bulkAvailability({
      source: 'invalid-airline' as any,
      cabinClass: 'business',
    });
  } catch (error) {
    handleError(error);
  }
}

/**
 * Centralized error handling function that handles all error types
 */
function handleError(error: unknown): void {
  if (error instanceof SeatsAeroAuthError) {
    console.error('❌ Authentication Error');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);
    console.error('   → Action: Check your API key in environment variables');
    console.error('   → Get your API key at: https://seats.aero/partner-api');

  } else if (error instanceof SeatsAeroValidationError) {
    console.error('❌ Validation Error');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);
    console.error('   Validation Errors:');

    for (const validationError of error.validationErrors) {
      console.error(`     • ${validationError.path.join('.')}: ${validationError.message}`);
      console.error(`       Code: ${validationError.code}`);
    }

    console.error('   → Action: Fix the validation errors above');

  } else if (error instanceof SeatsAeroRateLimitError) {
    console.error('❌ Rate Limit Exceeded');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);

    if (error.retryAfter) {
      console.error(`   Retry After: ${error.retryAfter} seconds`);
      console.error(`   → Action: Wait ${error.retryAfter} seconds before retrying`);
    } else {
      console.error('   → Action: Wait before making more requests');
    }

    console.error('   → Note: Pro users are limited to 1,000 API calls per day');

  } else if (error instanceof SeatsAeroNotFoundError) {
    console.error('❌ Resource Not Found');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);
    console.error('   → Action: Verify the resource ID or search parameters');

  } else if (error instanceof SeatsAeroServerError) {
    console.error('❌ Server Error');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);
    console.error('   → Action: The Seats.aero API is experiencing issues');
    console.error('   → Try again in a few moments or check status at seats.aero');

  } else if (error instanceof SeatsAeroNetworkError) {
    console.error('❌ Network Error');
    console.error('   Message:', error.message);
    console.error('   → Action: Check your internet connection');
    console.error('   → The request may have timed out - try increasing the timeout');

  } else if (error instanceof SeatsAeroError) {
    console.error('❌ General API Error');
    console.error('   Message:', error.message);
    console.error('   Status Code:', error.statusCode);
    console.error('   → Action: Review the error message above');

  } else if (error instanceof Error) {
    console.error('❌ Unexpected Error');
    console.error('   Message:', error.message);
    console.error('   Name:', error.name);
    console.error('   Stack:', error.stack);

  } else {
    console.error('❌ Unknown Error');
    console.error('   Error:', error);
  }
}

/**
 * Example of graceful degradation with error handling
 */
async function gracefulDegradationExample() {
  console.log('\n\nExample 9: Graceful Degradation\n');

  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  const routes = [
    { origin: 'LAX', destination: 'NRT' },
    { origin: 'SFO', destination: 'HND' },
    { origin: 'JFK', destination: 'LHR' },
  ];

  const results = [];

  for (const route of routes) {
    try {
      console.log(`Searching ${route.origin} → ${route.destination}...`);

      const searchResults = await client.cachedSearch({
        originAirport: route.origin,
        destinationAirport: route.destination,
        cabinClass: 'business',
        take: 10,
      });

      results.push({
        route: `${route.origin}-${route.destination}`,
        count: searchResults.count,
        success: true,
      });

      console.log(`  ✅ Found ${searchResults.count} results`);

    } catch (error) {
      // Log error but continue with other routes
      console.error(`  ❌ Error for ${route.origin} → ${route.destination}`);

      if (error instanceof SeatsAeroError) {
        console.error(`     ${error.message}`);
      }

      results.push({
        route: `${route.origin}-${route.destination}`,
        count: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    // Add delay between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n=== Summary ===');
  console.log(`Total routes checked: ${routes.length}`);
  console.log(`Successful: ${results.filter(r => r.success).length}`);
  console.log(`Failed: ${results.filter(r => !r.success).length}`);
}

// Run all examples
async function main() {
  console.log('=== Seats.aero SDK Error Handling Examples ===\n');

  // Only run the first example by default to avoid spamming the API
  await searchWithErrorHandling();

  // Uncomment to run other examples:
  // await testAuthenticationError();
  // await testValidationError();
  // await testNotFoundError();
  // await testRateLimitError();
  // await testNetworkError();
  // await testRetryWithExponentialBackoff();
  // await testBulkErrorHandling();
  // await gracefulDegradationExample();

  console.log('\n✅ Error handling examples completed');
  console.log('\nNote: Some examples are commented out to avoid API rate limits.');
  console.log('Uncomment them in the main() function to test specific error cases.');
}

main().catch(console.error);
