/**
 * Basic Search Example
 *
 * This example demonstrates how to perform a simple cached search
 * for award availability between two airports.
 */

import { SeatsAeroClient } from '@briangrober/seats-aero-client';

async function main() {
  // Initialize the client with your API key
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('Searching for business class flights from LAX to NRT...\n');

  try {
    // Search for business class flights from Los Angeles to Tokyo
    const results = await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      cabinClass: 'business',
      startDate: '2024-06-01',
      endDate: '2024-06-30',
      onlyDirectFlights: false, // Include connections
      take: 50, // Limit to 50 results
    });

    console.log(`Found ${results.count} total results`);
    console.log(`Showing ${results.data.length} results\n`);

    // Process each availability result
    for (const availability of results.data) {
      console.log(`Date: ${availability.date}`);
      console.log(`Route: ${availability.originAirport} -> ${availability.destinationAirport}`);
      console.log(`Source: ${availability.source}`);

      // Check business class availability
      if (availability.JAvailable) {
        console.log('✅ Business class available!');
        console.log(`   Mileage cost: ${availability.JMileageCost?.toLocaleString() || 'N/A'} miles`);
        console.log(`   Remaining seats: ${availability.JRemainingSeats || 'Unknown'}`);
        console.log(`   Direct: ${availability.JDirect ? 'Yes' : 'No (connections)'}`);
        console.log(`   Airlines: ${availability.JAirlines.join(', ')}`);
      } else {
        console.log('❌ No business class availability');
      }

      // Check other cabin classes
      const otherAvailable = [];
      if (availability.YAvailable) otherAvailable.push('Economy');
      if (availability.WAvailable) otherAvailable.push('Premium Economy');
      if (availability.FAvailable) otherAvailable.push('First Class');

      if (otherAvailable.length > 0) {
        console.log(`   Other cabins available: ${otherAvailable.join(', ')}`);
      }

      console.log('---');
    }

    // Show pagination info
    if (results.hasMore) {
      console.log(`\n📄 More results available. Use cursor: ${results.cursor}`);
    } else {
      console.log('\n✅ All results retrieved');
    }

  } catch (error) {
    console.error('Error searching for availability:', error);
    process.exit(1);
  }
}

// Run the example
main().catch(console.error);
