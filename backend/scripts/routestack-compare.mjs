#!/usr/bin/env node
/**
 * For each leg in a fixed route, searches twice:
 *   1. Cheapest any (no stop filter)
 *   2. Cheapest non-stop only
 * Shows both side by side and totals for each strategy.
 *
 * Usage: APIKEY=<key> APISECRET=<secret> node routestack-compare.mjs
 */
import crypto from 'node:crypto';

const BASE_URL   = 'https://evolvemcp.routestack.ai';
const API_KEY    = process.env.APIKEY;
const API_SECRET = process.env.APISECRET;

if (!API_KEY || !API_SECRET) {
  console.error('Usage: APIKEY=<key> APISECRET=<secret> node routestack-compare.mjs');
  process.exit(1);
}

const START_DATE   = '2027-06-15';
const DAYS_PER_LEG = 3;

const ROUTES = [
  ['LHR', 'AMS', 'BER', 'FCO', 'BCN', 'LHR'],
  ['LHR', 'PMI', 'FCO', 'ATH', 'BUD', 'LHR'],
];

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
      params:  { name, arguments: args },
    }),
  });

  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('text/event-stream')) {
    const text = await res.text();
    return text.split('\n')
      .filter(l => l.startsWith('data:'))
      .map(l => { try { return JSON.parse(l.slice(5).trim()); } catch { return null; } })
      .filter(Boolean)[0];
  }
  return res.json();
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// ── Flight search ─────────────────────────────────────────────────────────────

async function search(token, origin, destination, date, directOnly = false) {
  const filter = {
    origin, destination, departureDate: date,
    adults: 1, cabinClass: 'Economy', type: 'OneWay',
    ...(directOnly ? { filters: { stops: [0] } } : {}),
  };

  const response = await mcpCall(token, 'flight_search', { filter });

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

// ── Format helpers ────────────────────────────────────────────────────────────

function fmt(fare) {
  if (!fare) return '(no service)       ';
  const stops = fare.stops === 0 ? 'direct' : `${fare.stops}stop `;
  return `$${fare.price.toFixed(0).padStart(4)}  ${stops}  ${String(fare.duration).padStart(3)}min  ${fare.airline}`;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Authenticating...');
  const token = await getToken();
  console.log('OK\n');

  for (const route of ROUTES) {
    console.log(`\n${'═'.repeat(70)}`);
    console.log(`Route: ${route.join(' → ')}`);
    console.log('═'.repeat(70));
    console.log(`${'Leg'.padEnd(12)}  ${'Date'.padEnd(10)}  ${'Cheapest any'.padEnd(38)}  Direct only`);
    console.log('─'.repeat(70));

    let totalAny    = 0;
    let totalDirect = 0;
    let anyMissing  = false;
    let dirMissing  = false;
    const legs = [];

    for (let i = 0; i < route.length - 1; i++) {
      const from = route[i];
      const to   = route[i + 1];
      const date = addDays(START_DATE, i * DAYS_PER_LEG);

      process.stdout.write(`  ${from} → ${to}   ${date}  `);

      const [any, direct] = await Promise.all([
        search(token, from, to, date, false),
        search(token, from, to, date, true),
      ]);

      await sleep(300);

      console.log(`${fmt(any).padEnd(38)}  ${fmt(direct)}`);
      legs.push({ from, to, date, any, direct });

      if (any)    totalAny    += any.price;    else anyMissing  = true;
      if (direct) totalDirect += direct.price; else dirMissing  = true;
    }

    console.log('─'.repeat(70));
    console.log(`${'TOTAL'.padEnd(24)}  ${anyMissing  ? '(incomplete)'.padEnd(38) : `$${totalAny.toFixed(2)}`.padEnd(38)}  ${dirMissing ? '(incomplete)' : `$${totalDirect.toFixed(2)}`}`);
    if (!anyMissing && !dirMissing) {
      const premium = ((totalDirect - totalAny) / totalAny * 100).toFixed(1);
      console.log(`Direct premium: +$${(totalDirect - totalAny).toFixed(2)} (${premium}%)`);
    }
  }
}

main().catch(err => { console.error(err); process.exit(1); });
