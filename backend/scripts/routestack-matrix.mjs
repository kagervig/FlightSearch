#!/usr/bin/env node
/**
 * Full route exploration: queries every (origin, destination, date) triplet
 * that appears across all 4! = 24 permutations of the destination cities,
 * then finds the cheapest round-trip order.
 *
 * Usage: APIKEY=<key> APISECRET=<secret> node routestack-matrix.mjs
 */
import crypto from 'node:crypto';

const BASE_URL   = 'https://evolvemcp.routestack.ai';
const API_KEY    = process.env.APIKEY;
const API_SECRET = process.env.APISECRET;

if (!API_KEY || !API_SECRET) {
  console.error('Usage: APIKEY=<key> APISECRET=<secret> node routestack-matrix.mjs');
  process.exit(1);
}

const HOME         = 'LGW';
const DESTINATIONS = ['CDG', 'FCO', 'BUD', 'IBZ'];
const START_DATE   = '2027-01-15';
const DAYS_PER_LEG = 3;

// ── Auth ──────────────────────────────────────────────────────────────────────

async function getToken() {
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce     = crypto.randomUUID();
  const hmac      = crypto
    .createHmac('sha256', API_SECRET)
    .update(`${API_KEY}:${timestamp}:${nonce}`)
    .digest('base64url');

  const res = await fetch(`${BASE_URL}/mcp/auth/partner-token`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ apiKey: API_KEY, timestamp, nonce, hmac }),
  });
  if (!res.ok) throw new Error(`Auth failed ${res.status}: ${await res.text()}`);
  const { token } = await res.json();
  return token;
}

// ── MCP ───────────────────────────────────────────────────────────────────────

async function mcpCall(token, name, args) {
  const res = await fetch(`${BASE_URL}/mcp`, {
    method:  'POST',
    headers: {
      Authorization:  `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept:         'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'tools/call',
      params: { name, arguments: args },
    }),
  });

  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('text/event-stream')) {
    const text   = await res.text();
    const events = text.split('\n')
      .filter(l => l.startsWith('data:'))
      .map(l => { try { return JSON.parse(l.slice(5).trim()); } catch { return null; } })
      .filter(Boolean);
    return events[0];
  }
  return res.json();
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// ── Permutations ──────────────────────────────────────────────────────────────

function permutations(arr) {
  if (arr.length <= 1) return [arr];
  return arr.flatMap((v, i) =>
    permutations([...arr.slice(0, i), ...arr.slice(i + 1)]).map(p => [v, ...p])
  );
}

// ── Flight search ─────────────────────────────────────────────────────────────

async function cheapestFare(token, origin, destination, date) {
  const response = await mcpCall(token, 'flight_search', {
    filter: { origin, destination, departureDate: date, adults: 1, cabinClass: 'Economy', type: 'OneWay' },
  });

  const structured = response?.result?.structuredContent?.result;
  const fromText   = (() => {
    try { return JSON.parse(response?.result?.content?.[0]?.text ?? '{}').result; } catch { return null; }
  })();
  const results = structured ?? fromText ?? [];

  if (!Array.isArray(results) || !results.length) return null;

  const cheapest = results.reduce((best, r) => {
    const price = r.ourprice ?? r.totalFare ?? Infinity;
    return price < (best.ourprice ?? best.totalFare ?? Infinity) ? r : best;
  });

  return {
    price:    cheapest.ourprice ?? cheapest.totalFare,
    airline:  cheapest.flights?.[0]?.airline ?? '?',
    stops:    cheapest.stops,
    duration: cheapest.flights?.reduce((s, f) => s + (f.triptime ?? 0), 0),
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Authenticating...');
  const token = await getToken();
  console.log('OK\n');

  // Build every unique (origin, destination, date) triplet across all permutations.
  // Route shape: HOME → p[0] → p[1] → p[2] → p[3] → HOME
  // Leg i departs on START_DATE + i * DAYS_PER_LEG
  const perms    = permutations(DESTINATIONS);
  const triplets = new Map(); // key = "origin|dest|date"

  for (const perm of perms) {
    const route = [HOME, ...perm, HOME];
    for (let i = 0; i < route.length - 1; i++) {
      const from = route[i];
      const to   = route[i + 1];
      const date = addDays(START_DATE, i * DAYS_PER_LEG);
      const key  = `${from}|${to}|${date}`;
      if (!triplets.has(key)) triplets.set(key, { from, to, date });
    }
  }

  console.log(`Querying ${triplets.size} unique (origin, dest, date) triplets...\n`);

  // Query all triplets
  const results = new Map();
  let n = 0;
  for (const [key, { from, to, date }] of triplets) {
    n++;
    process.stdout.write(`[${n}/${triplets.size}] ${from} → ${to} on ${date}... `);
    try {
      const fare = await cheapestFare(token, from, to, date);
      results.set(key, fare);
      if (fare) {
        console.log(`$${fare.price.toFixed(0)}  (${fare.airline}, ${fare.stops} stop${fare.stops !== 1 ? 's' : ''}, ${fare.duration}min)`);
      } else {
        console.log('no results');
      }
    } catch (err) {
      results.set(key, null);
      console.log(`ERROR: ${err.message}`);
    }
    await sleep(400);
  }

  // Find cheapest permutation using actual per-date prices
  console.log('\n── Route comparison ────────────────────────────────────────────');

  const ranked = [];
  for (const perm of perms) {
    const route = [HOME, ...perm, HOME];
    let total = 0;
    let valid = true;
    const legs = [];

    for (let i = 0; i < route.length - 1; i++) {
      const from = route[i];
      const to   = route[i + 1];
      const date = addDays(START_DATE, i * DAYS_PER_LEG);
      const fare = results.get(`${from}|${to}|${date}`);
      if (!fare) { valid = false; break; }
      total += fare.price;
      legs.push({ from, to, date, ...fare });
    }

    if (valid) ranked.push({ route, total, legs });
  }

  ranked.sort((a, b) => a.total - b.total);

  if (!ranked.length) {
    console.log('No complete routes found — some legs had no results.');
    return;
  }

  ranked.forEach(({ route, total, legs }, i) => {
    console.log(`\n#${i + 1}  ${route.join(' → ')}  →  $${total.toFixed(2)}`);
    for (const leg of legs) {
      console.log(`     ${leg.from} → ${leg.to}  ${leg.date}  $${leg.price.toFixed(0)}  ${leg.airline}  ${leg.stops}stop  ${leg.duration}min`);
    }
  });

  console.log(`\n── Summary ─────────────────────────────────────────────────────`);
  console.log(`Cheapest: ${ranked[0].route.join(' → ')}  $${ranked[0].total.toFixed(2)}`);
  console.log(`Priciest: ${ranked[ranked.length - 1].route.join(' → ')}  $${ranked[ranked.length - 1].total.toFixed(2)}`);
  console.log(`Price spread: $${(ranked[ranked.length - 1].total - ranked[0].total).toFixed(2)}`);
}

main().catch(err => { console.error(err); process.exit(1); });
