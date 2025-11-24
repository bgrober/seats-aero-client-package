/**
 * Bulk Availability Example
 *
 * This example demonstrates how to retrieve bulk availability data
 * across all routes for a specific mileage program.
 */

import { SeatsAeroClient } from '@briangrober/seats-aero-client';
import type { Availability } from '@briangrober/seats-aero-client';

async function main() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('Fetching bulk availability for United MileagePlus...\n');

  try {
    // Example 1: Get all business class availability for United in June
    console.log('=== Example 1: All United business class in June ===\n');

    const juneResults = await client.bulkAvailability({
      source: 'united',
      cabinClass: 'business',
      startDate: '2024-06-01',
      endDate: '2024-06-30',
      take: 200,
    });

    console.log(`Found ${juneResults.count} total results`);
    console.log(`Retrieved ${juneResults.data.length} results\n`);

    // Analyze routes
    const routeMap = new Map<string, Availability[]>();
    for (const result of juneResults.data) {
      if (result.JAvailable) {
        const routeKey = `${result.originAirport}-${result.destinationAirport}`;
        if (!routeMap.has(routeKey)) {
          routeMap.set(routeKey, []);
        }
        routeMap.get(routeKey)!.push(result);
      }
    }

    console.log(`Unique routes with availability: ${routeMap.size}\n`);

    // Show top routes by number of available dates
    const topRoutes = Array.from(routeMap.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 10);

    console.log('Top 10 routes by availability:');
    for (const [route, dates] of topRoutes) {
      const [origin, dest] = route.split('-');
      const avgCost = dates.reduce((sum, d) => sum + (d.JMileageCost || 0), 0) / dates.length;
      console.log(`  ${origin} → ${dest}: ${dates.length} dates available`);
      console.log(`    Avg cost: ${Math.round(avgCost).toLocaleString()} miles`);
    }

    // Example 2: Filter by region
    console.log('\n\n=== Example 2: North America to Europe ===\n');

    const europeResults = await client.bulkAvailability({
      source: 'united',
      cabinClass: 'business',
      originRegion: 'North America',
      destinationRegion: 'Europe',
      startDate: '2024-09-01',
      endDate: '2024-09-30',
      take: 100,
    });

    console.log(`Found ${europeResults.count} results to Europe\n`);

    // Group by destination city
    const destCities = new Map<string, number>();
    for (const result of europeResults.data) {
      if (result.JAvailable) {
        destCities.set(
          result.destinationAirport,
          (destCities.get(result.destinationAirport) || 0) + 1
        );
      }
    }

    console.log('Availability by European destination:');
    const sortedDests = Array.from(destCities.entries())
      .sort((a, b) => b[1] - a[1]);

    for (const [dest, count] of sortedDests.slice(0, 10)) {
      console.log(`  ${dest}: ${count} dates`);
    }

    // Example 3: Find best deals
    console.log('\n\n=== Example 3: Finding best deals ===\n');

    const allDeals = await client.bulkAvailability({
      source: 'united',
      cabinClass: 'business',
      startDate: '2024-06-01',
      endDate: '2024-06-30',
      take: 500,
    });

    // Filter to only available flights with mileage cost
    const dealsWithCost = allDeals.data.filter(
      d => d.JAvailable && d.JMileageCost !== null && d.JDirect
    );

    if (dealsWithCost.length > 0) {
      // Sort by mileage cost
      const cheapestDeals = dealsWithCost
        .sort((a, b) => (a.JMileageCost || 0) - (b.JMileageCost || 0))
        .slice(0, 10);

      console.log('Top 10 cheapest direct business class flights:');
      for (const deal of cheapestDeals) {
        console.log(
          `  ${deal.date}: ${deal.originAirport} → ${deal.destinationAirport} - ${deal.JMileageCost?.toLocaleString()} miles`
        );
        console.log(`    Airlines: ${deal.JAirlines.join(', ')}`);
      }
    }

    // Example 4: Paginate through large result sets
    console.log('\n\n=== Example 4: Paginating bulk results ===\n');

    let totalFetched = 0;
    let cursor: number | undefined;
    let hasMore = true;
    let pageCount = 0;
    const maxPages = 3; // Limit for this example

    while (hasMore && pageCount < maxPages) {
      pageCount++;

      const pageResults = await client.bulkAvailability({
        source: 'alaska',
        cabinClass: 'first',
        cursor,
        take: 100,
      });

      totalFetched += pageResults.data.length;
      hasMore = pageResults.hasMore;
      cursor = pageResults.cursor;

      console.log(`Page ${pageCount}: fetched ${pageResults.data.length} results`);
      console.log(`  Total: ${totalFetched} / ${pageResults.count}`);

      if (hasMore && pageCount < maxPages) {
        // Add delay between requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log(`\n✅ Fetched ${totalFetched} results across ${pageCount} pages`);

  } catch (error) {
    console.error('Error fetching bulk availability:', error);
    process.exit(1);
  }
}

// Run the example
main().catch(console.error);
