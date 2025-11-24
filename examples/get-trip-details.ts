/**
 * Get Trip Details Example
 *
 * This example demonstrates how to get detailed trip information
 * and explore available routes for a mileage program.
 */

import { SeatsAeroClient } from '@briangrober/seats-aero-client';
import type { AvailabilityTrip, Route } from '@briangrober/seats-aero-client';

async function getTripDetailsExample() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('=== Example 1: Search and Get Trip Details ===\n');

  try {
    // First, search for availability to get trip IDs
    console.log('Searching for flights with trip details...');

    const searchResults = await client.cachedSearch({
      originAirport: 'LAX',
      destinationAirport: 'NRT',
      cabinClass: 'business',
      startDate: '2024-06-01',
      endDate: '2024-06-07',
      includeTrips: true, // Include trip details in response
      take: 5,
    });

    console.log(`Found ${searchResults.data.length} results\n`);

    // Get the first available business class flight
    const availableResult = searchResults.data.find(r => r.JAvailable);

    if (!availableResult) {
      console.log('❌ No business class availability found in this date range');
      return;
    }

    console.log(`Selected date: ${availableResult.date}`);
    console.log(`Route: ${availableResult.originAirport} → ${availableResult.destinationAirport}`);
    console.log(`Source: ${availableResult.source}\n`);

    // Note: In the actual API response, you would get a revalidation ID
    // For this example, we'll show how to use the getTrip method
    // const tripId = availableResult.revalidationId;

    // Simulating a trip ID (in practice, this comes from the search results)
    const tripId = 'example-trip-id';

    console.log(`Fetching detailed trip information for ID: ${tripId}...\n`);

    // Uncomment to fetch actual trip details when you have a valid trip ID:
    // const trip = await client.getTrip(tripId);
    // displayTripDetails(trip);

    // For demonstration, show what trip details would look like
    console.log('Trip details would include:');
    console.log('  • Complete segment information (flight numbers, times, aircraft)');
    console.log('  • Duration and number of stops');
    console.log('  • Exact mileage cost and taxes');
    console.log('  • Remaining seats available');
    console.log('  • Booking links for each mileage program');

  } catch (error) {
    console.error('Error fetching trip details:', error);
  }
}

async function getRoutesExample() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('\n\n=== Example 2: Explore Available Routes ===\n');

  try {
    // Get all routes for United MileagePlus
    console.log('Fetching all routes for United MileagePlus...');

    const routes = await client.getRoutes('united');

    console.log(`\n✅ Found ${routes.length} total routes\n`);

    // Analyze routes
    analyzeRoutes(routes);

    // Find specific routes
    console.log('\n--- Routes from LAX ---');
    const laxRoutes = routes.filter(r => r.originAirport === 'LAX');
    console.log(`Found ${laxRoutes.length} routes from LAX\n`);

    // Show first 10 LAX routes
    for (const route of laxRoutes.slice(0, 10)) {
      console.log(`  LAX → ${route.destinationAirport}`);
    }

    // Find routes to Tokyo airports
    console.log('\n--- Routes to Tokyo (NRT/HND) ---');
    const tokyoRoutes = routes.filter(
      r => r.destinationAirport === 'NRT' || r.destinationAirport === 'HND'
    );

    console.log(`Found ${tokyoRoutes.length} routes to Tokyo\n`);

    for (const route of tokyoRoutes) {
      console.log(`  ${route.originAirport} → ${route.destinationAirport}`);
    }

    // Find longest routes (if distance data is available)
    console.log('\n--- Sample Routes ---');
    for (const route of routes.slice(0, 20)) {
      console.log(
        `  ${route.originAirport} → ${route.destinationAirport}`
      );
    }

  } catch (error) {
    console.error('Error fetching routes:', error);
  }
}

async function compareRoutesAcrossPrograms() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('\n\n=== Example 3: Compare Routes Across Programs ===\n');

  const programs = ['united', 'american', 'delta', 'alaska'];

  try {
    const routeCounts: Record<string, number> = {};

    for (const program of programs) {
      console.log(`Fetching routes for ${program}...`);

      const routes = await client.getRoutes(program as any);
      routeCounts[program] = routes.length;

      console.log(`  ${program}: ${routes.length} routes`);

      // Add delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n=== Summary ===');
    const sortedPrograms = Object.entries(routeCounts)
      .sort((a, b) => b[1] - a[1]);

    for (const [program, count] of sortedPrograms) {
      console.log(`  ${program}: ${count.toLocaleString()} routes`);
    }

  } catch (error) {
    console.error('Error comparing routes:', error);
  }
}

async function findRoutesForPlanning() {
  const client = new SeatsAeroClient({
    apiKey: process.env.SEATS_API_KEY!,
  });

  console.log('\n\n=== Example 4: Route Planning ===\n');

  try {
    // Get routes for your preferred program
    const routes = await client.getRoutes('united');

    // Plan a trip: Find routes from NYC area airports
    const nycAirports = ['JFK', 'EWR', 'LGA'];
    const nycRoutes = routes.filter(r =>
      nycAirports.includes(r.originAirport)
    );

    console.log(`Routes from NYC area: ${nycRoutes.length}\n`);

    // Group by destination
    const destinationMap = new Map<string, string[]>();

    for (const route of nycRoutes) {
      const dest = route.destinationAirport;
      if (!destinationMap.has(dest)) {
        destinationMap.set(dest, []);
      }
      destinationMap.get(dest)!.push(route.originAirport);
    }

    console.log('Destinations reachable from NYC:');
    const destinations = Array.from(destinationMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]));

    let count = 0;
    for (const [dest, origins] of destinations) {
      if (count++ < 30) { // Show first 30
        console.log(`  ${dest}: from ${origins.join(', ')}`);
      }
    }

    if (destinations.length > 30) {
      console.log(`  ... and ${destinations.length - 30} more destinations`);
    }

  } catch (error) {
    console.error('Error planning routes:', error);
  }
}

/**
 * Display detailed trip information
 */
function displayTripDetails(trip: AvailabilityTrip): void {
  console.log('=== Trip Details ===\n');

  console.log(`Duration: ${Math.floor(trip.duration / 60)} hours ${trip.duration % 60} minutes`);
  console.log(`Stops: ${trip.stops}`);
  console.log(`Mileage Cost: ${trip.mileageCost.toLocaleString()} miles`);
  console.log(`Taxes & Fees: $${trip.taxes.toFixed(2)}`);
  console.log(`Remaining Seats: ${trip.remainingSeats}`);
  console.log(`Trip ID: ${trip.revalidationId}\n`);

  console.log('=== Segments ===\n');

  for (let i = 0; i < trip.segments.length; i++) {
    const segment = trip.segments[i];

    console.log(`Segment ${i + 1}:`);
    console.log(`  Flight: ${segment.flightNumber}`);
    console.log(`  Route: ${segment.originAirport} → ${segment.destinationAirport}`);
    console.log(`  Departure: ${new Date(segment.departureTime).toLocaleString()}`);
    console.log(`  Arrival: ${new Date(segment.arrivalTime).toLocaleString()}`);
    console.log(`  Aircraft: ${segment.aircraft}`);
    console.log(`  Fare Class: ${segment.fareClass}`);
    console.log(`  Distance: ${segment.distance} miles`);

    if (i < trip.segments.length - 1) {
      // Calculate layover time
      const currentArrival = new Date(segment.arrivalTime);
      const nextDeparture = new Date(trip.segments[i + 1].departureTime);
      const layoverMinutes = Math.floor(
        (nextDeparture.getTime() - currentArrival.getTime()) / 60000
      );

      console.log(`  Layover: ${Math.floor(layoverMinutes / 60)}h ${layoverMinutes % 60}m`);
    }

    console.log();
  }

  if (trip.bookingLinks.length > 0) {
    console.log('=== Booking Links ===\n');

    for (const link of trip.bookingLinks) {
      console.log(`  ${link.source}: ${link.url}`);
    }
  }
}

/**
 * Analyze route data
 */
function analyzeRoutes(routes: Route[]): void {
  // Count unique origins and destinations
  const origins = new Set(routes.map(r => r.originAirport));
  const destinations = new Set(routes.map(r => r.destinationAirport));

  console.log('Route Statistics:');
  console.log(`  Unique origin airports: ${origins.size}`);
  console.log(`  Unique destination airports: ${destinations.size}`);
  console.log(`  Average routes per origin: ${(routes.length / origins.size).toFixed(1)}`);

  // Find most popular origins
  const originCounts = new Map<string, number>();
  for (const route of routes) {
    originCounts.set(
      route.originAirport,
      (originCounts.get(route.originAirport) || 0) + 1
    );
  }

  const topOrigins = Array.from(originCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  console.log('\nTop 10 origin airports by number of routes:');
  for (const [airport, count] of topOrigins) {
    console.log(`  ${airport}: ${count} routes`);
  }
}

// Run all examples
async function main() {
  console.log('=== Seats.aero SDK - Trip Details & Routes Examples ===\n');

  await getTripDetailsExample();
  await getRoutesExample();
  await compareRoutesAcrossPrograms();
  await findRoutesForPlanning();

  console.log('\n✅ All examples completed');
}

main().catch(console.error);
