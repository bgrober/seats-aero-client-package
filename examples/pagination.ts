/**
 * Pagination Example
 *
 * This example demonstrates how to paginate through search results
 * using cursor-based pagination.
 */

import { SeatsAeroClient } from '@briangrober/seats-aero-client';
import type { Availability } from '@briangrober/seats-aero-client';

async function main() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('Fetching all business class availability from SFO to Tokyo...\n');

  const allResults: Availability[] = [];
  let cursor: number | undefined;
  let pageNumber = 0;
  let hasMore = true;

  try {
    // Paginate through all results
    while (hasMore) {
      pageNumber++;
      console.log(`Fetching page ${pageNumber}...`);

      const results = await client.cachedSearch({
        originAirport: 'SFO',
        destinationAirport: 'NRT',
        cabinClass: 'business',
        startDate: '2024-06-01',
        endDate: '2024-12-31',
        cursor, // Pass cursor from previous page (undefined for first page)
        take: 100, // Fetch 100 results per page
      });

      console.log(`  Retrieved ${results.data.length} results`);
      console.log(`  Total count: ${results.count}`);

      // Add results to our collection
      allResults.push(...results.data);

      // Update pagination state
      hasMore = results.hasMore;
      cursor = results.cursor;

      // Show progress
      console.log(`  Progress: ${allResults.length} / ${results.count} results`);

      if (hasMore) {
        console.log(`  Next cursor: ${cursor}\n`);
      } else {
        console.log('  ✅ All pages retrieved\n');
      }

      // Optional: Add delay between requests to be respectful of rate limits
      if (hasMore) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log('=== Summary ===');
    console.log(`Total results fetched: ${allResults.length}`);
    console.log(`Pages fetched: ${pageNumber}\n`);

    // Analyze the results
    const availableDates = allResults.filter(a => a.JAvailable);
    console.log(`Dates with business class availability: ${availableDates.length}`);

    // Group by airline
    const airlineStats = new Map<string, number>();
    for (const result of availableDates) {
      for (const airline of result.JAirlines) {
        airlineStats.set(airline, (airlineStats.get(airline) || 0) + 1);
      }
    }

    console.log('\nAvailability by airline:');
    const sortedAirlines = Array.from(airlineStats.entries())
      .sort((a, b) => b[1] - a[1]);

    for (const [airline, count] of sortedAirlines) {
      console.log(`  ${airline}: ${count} dates`);
    }

    // Find cheapest options
    if (availableDates.length > 0) {
      const withMileageCost = availableDates.filter(a => a.JMileageCost !== null);

      if (withMileageCost.length > 0) {
        const cheapest = withMileageCost.sort((a, b) =>
          (a.JMileageCost || 0) - (b.JMileageCost || 0)
        )[0];

        console.log('\nCheapest option:');
        console.log(`  Date: ${cheapest.date}`);
        console.log(`  Cost: ${cheapest.JMileageCost?.toLocaleString()} miles`);
        console.log(`  Airlines: ${cheapest.JAirlines.join(', ')}`);
        console.log(`  Direct: ${cheapest.JDirect ? 'Yes' : 'No'}`);
      }
    }

    // Show some sample dates with availability
    console.log('\nSample dates with availability (first 10):');
    for (const result of availableDates.slice(0, 10)) {
      console.log(`  ${result.date}: ${result.JMileageCost?.toLocaleString() || 'N/A'} miles (${result.JAirlines.join(', ')})`);
    }

  } catch (error) {
    console.error('Error during pagination:', error);
    process.exit(1);
  }
}

// Run the example
main().catch(console.error);
