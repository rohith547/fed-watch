// Live API test — tests the /api/fred proxy against real FRED data
// Run with: node tests/api.test.js (requires FRED_API_KEY in env)
// For local: FRED_API_KEY=your_key node tests/api.test.js

const FRED_KEY = process.env.FRED_API_KEY || process.env.VITE_FRED_API_KEY;
const BASE_URL = process.env.TEST_BASE_URL || 'https://pricedin-fed.vercel.app';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

async function fetchProxy(seriesId, params = {}) {
  const query = new URLSearchParams({ series_id: seriesId, limit: 5, sort_order: 'desc', ...params });
  const url = `${BASE_URL}/api/fred?${query}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

console.log(`\n🌐 API Tests → ${BASE_URL}\n`);

// FRED proxy tests
await test('DFEDTARU returns observations', async () => {
  const data = await fetchProxy('DFEDTARU');
  assert(Array.isArray(data.observations), 'observations not array');
  assert(data.observations.length > 0, 'no observations');
  assert(data.observations[0].value !== '.', 'value is missing');
});

await test('DFEDTARL returns observations', async () => {
  const data = await fetchProxy('DFEDTARL');
  assert(data.observations?.length > 0, 'no data');
});

await test('DFF effective rate is valid number', async () => {
  const data = await fetchProxy('DFF');
  const val = parseFloat(data.observations[0]?.value);
  assert(!isNaN(val) && val > 0 && val < 25, `Invalid rate: ${val}`);
});

await test('CPIAUCSL returns monthly data', async () => {
  const data = await fetchProxy('CPIAUCSL', { limit: 13 });
  assert(data.observations?.length >= 1, 'no CPI data');
});

await test('UNRATE is between 0 and 25', async () => {
  const data = await fetchProxy('UNRATE');
  const val = parseFloat(data.observations[0]?.value);
  assert(val > 0 && val < 25, `Unexpected unemployment: ${val}`);
});

await test('Blocked series returns 400', async () => {
  const query = new URLSearchParams({ series_id: 'GDP' });
  const res = await fetch(`${BASE_URL}/api/fred?${query}`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

await test('Missing series_id returns 400', async () => {
  const res = await fetch(`${BASE_URL}/api/fred`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

await test('Upper bound >= lower bound', async () => {
  const [upper, lower] = await Promise.all([
    fetchProxy('DFEDTARU'),
    fetchProxy('DFEDTARL'),
  ]);
  const u = parseFloat(upper.observations[0]?.value);
  const l = parseFloat(lower.observations[0]?.value);
  assert(u >= l, `Upper ${u} < Lower ${l}`);
});

await test('Rate spread is exactly 0.25 (standard Fed range)', async () => {
  const [upper, lower] = await Promise.all([
    fetchProxy('DFEDTARU'),
    fetchProxy('DFEDTARL'),
  ]);
  const spread = parseFloat(upper.observations[0]?.value) - parseFloat(lower.observations[0]?.value);
  assert(Math.abs(spread - 0.25) < 0.01, `Unexpected spread: ${spread}`);
});

console.log(`\n${passed + failed} tests · ${passed} passed · ${failed} failed\n`);
if (failed > 0) process.exit(1);
