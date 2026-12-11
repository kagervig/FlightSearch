#!/usr/bin/env node
/**
 * Explores cheapest flights from LHR via Google Flights (SerpAPI).
 * Usage: SERPAPI_KEY=<key> node serpapi-explore.mjs
 */

const API_KEY = process.env.SERPAPI_KEY;
if (!API_KEY) {
  console.error('Usage: SERPAPI_KEY=<key> node serpapi-explore.mjs');
  process.exit(1);
}

const params = new URLSearchParams({
  engine:        'google_travel_explore',
  departure_id:  'LHR',
  outbound_date: '2027-06-01',
  type:          '2',
  currency:      'GBP',
  hl:            'en',
  api_key:       API_KEY,
});

const url = `https://serpapi.com/search?${params}`;
console.log(`Fetching: ${url.replace(API_KEY, '<redacted>')}\n`);

const res  = await fetch(url);
const data = await res.json();

if (!res.ok || data.error) {
  console.error(`Error ${res.status}:`, data.error ?? data);
  process.exit(1);
}

// Print metadata so we can judge freshness
console.log('── Metadata ─────────────────────────────────────────────────────');
console.log('search_metadata:', JSON.stringify(data.search_metadata, null, 2));
console.log('search_parameters:', JSON.stringify(data.search_parameters, null, 2));

// Print destinations
const destinations = data.best_flights ?? data.other_flights ?? data.destinations ?? data.flights ?? [];
console.log(`\n── Results (${destinations.length} destinations) ──────────────────────────────`);

if (destinations.length === 0) {
  console.log('No destinations array found. Raw keys:', Object.keys(data));
  console.log('\nFull response:');
  console.log(JSON.stringify(data, null, 2));
} else {
  for (const d of destinations) {
    console.log(JSON.stringify(d, null, 2));
  }
}
