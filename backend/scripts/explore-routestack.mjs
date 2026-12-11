#!/usr/bin/env node
/**
 * RouteStack sandbox exploration script.
 * Usage: APIKEY=<key> APISECRET=<secret> node explore-routestack.mjs
 */
import crypto from 'node:crypto';

const BASE_URL   = 'https://evolvemcp.routestack.ai';
const API_KEY    = process.env.APIKEY;
const API_SECRET = process.env.APISECRET;

if (!API_KEY || !API_SECRET) {
  console.error('Usage: APIKEY=<key> APISECRET=<secret> node explore-routestack.mjs');
  process.exit(1);
}

async function readBody(res) {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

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

  const { token, expiresIn } = await res.json();
  console.log(`Authenticated. Token expires in ${expiresIn}s.\n`);
  return token;
}

async function get(token, path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: res.status, body: await readBody(res) };
}

async function mcpPost(token, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method:  'POST',
    headers: {
      Authorization:  `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept:         'application/json, text/event-stream',
    },
    body: JSON.stringify(body),
  });

  const contentType = res.headers.get('content-type') ?? '';

  if (contentType.includes('text/event-stream')) {
    // Collect SSE lines into an array
    const text   = await res.text();
    const events = text
      .split('\n')
      .filter(l => l.startsWith('data:'))
      .map(l => { try { return JSON.parse(l.slice(5).trim()); } catch { return l; } });
    return { status: res.status, body: events };
  }

  return { status: res.status, body: await readBody(res) };
}

function toolCall(id, name, args) {
  return { jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } };
}

async function main() {
  const token = await getToken();

  // Step 1: create a session (required before flight_search)
  console.log('Creating flight session...');
  const sessionResult = await mcpPost(token, '/mcp', toolCall(1, 'flight_session', {}));
  console.log(JSON.stringify(sessionResult.body, null, 2));

  // Step 2: search JFK → LAX, one-way, 1 adult, Economy
  console.log('\nSearching flights JFK → LAX...');
  const searchResult = await mcpPost(token, '/mcp', toolCall(2, 'flight_search', {
    filter: {
      origin:        'JFK',
      destination:   'LAX',
      departureDate: '2026-12-20',
      adults:        1,
      cabinClass:    'Economy',
      type:          'OneWay',
    },
  }));
  console.log(JSON.stringify(searchResult.body, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
