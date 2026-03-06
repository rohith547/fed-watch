// Tests for FOMC logic — run with: node tests/fomc.test.js
import {
  getNextMeeting,
  getDaysUntil,
  extractRateDecisions,
  getRateCycle,
  getRateStance,
  FOMC_MEETINGS,
} from '../src/lib/fomc.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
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

console.log('\n📋 FOMC Logic Tests\n');

test('FOMC_MEETINGS has 16 entries (8 per year × 2 years)', () => {
  assert(FOMC_MEETINGS.length === 16, `Expected 16, got ${FOMC_MEETINGS.length}`);
});

test('All meetings have required fields', () => {
  for (const m of FOMC_MEETINGS) {
    assert(m.date, `Missing date in ${JSON.stringify(m)}`);
    assert(m.label, `Missing label in ${JSON.stringify(m)}`);
    assert(typeof m.hasSEP === 'boolean', `Missing hasSEP in ${JSON.stringify(m)}`);
  }
});

test('Meetings are in chronological order', () => {
  for (let i = 1; i < FOMC_MEETINGS.length; i++) {
    assert(
      FOMC_MEETINGS[i].date > FOMC_MEETINGS[i - 1].date,
      `Out of order: ${FOMC_MEETINGS[i - 1].date} → ${FOMC_MEETINGS[i].date}`
    );
  }
});

test('Each year has exactly 4 SEP meetings', () => {
  for (const year of [2025, 2026]) {
    const sep = FOMC_MEETINGS.filter(m => m.year === year && m.hasSEP).length;
    assert(sep === 4, `Year ${year}: expected 4 SEP, got ${sep}`);
  }
});

test('getNextMeeting returns a future date', () => {
  const next = getNextMeeting();
  assert(next, 'No next meeting returned');
  assert(new Date(next.date) >= new Date(Date.now() - 86400000), `Meeting ${next.date} is in the past`);
});

test('getDaysUntil returns valid structure for future date', () => {
  const future = new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0];
  const r = getDaysUntil(future);
  assert(typeof r.days === 'number', 'days is not a number');
  assert(typeof r.hours === 'number', 'hours is not a number');
  assert(typeof r.minutes === 'number', 'minutes is not a number');
  assert(r.days >= 8 && r.days <= 12, `Expected ~10 days, got ${r.days}`);
});

test('getDaysUntil returns 0 for past date', () => {
  const past = '2020-01-01';
  const r = getDaysUntil(past);
  assert(r === 0, `Expected 0, got ${r}`);
});

test('extractRateDecisions detects hike correctly', () => {
  const obs = [
    { date: '2022-03-16', value: '0.25' },
    { date: '2022-05-04', value: '0.50' },
    { date: '2022-06-15', value: '1.75' },
  ];
  const decisions = extractRateDecisions(obs);
  assert(decisions.length === 2, `Expected 2 decisions, got ${decisions.length}`);
  assert(decisions[0].action === 'hike', `Expected hike, got ${decisions[0].action}`);
  assert(decisions[0].bps === 125, `Expected 125bps, got ${decisions[0].bps}`);
});

test('extractRateDecisions detects cut correctly', () => {
  const obs = [
    { date: '2024-09-18', value: '5.25' },
    { date: '2024-11-07', value: '4.75' },
  ];
  const decisions = extractRateDecisions(obs);
  assert(decisions[0].action === 'cut', `Expected cut, got ${decisions[0].action}`);
  assert(decisions[0].bps === -50, `Expected -50bps, got ${decisions[0].bps}`);
});

test('extractRateDecisions ignores non-changes', () => {
  const obs = [
    { date: '2024-01-01', value: '5.50' },
    { date: '2024-02-01', value: '5.50' },
    { date: '2024-03-01', value: '5.50' },
  ];
  const decisions = extractRateDecisions(obs);
  assert(decisions.length === 0, `Expected 0, got ${decisions.length}`);
});

test('extractRateDecisions skips invalid values', () => {
  const obs = [
    { date: '2024-01-01', value: '.' },
    { date: '2024-02-01', value: '5.50' },
    { date: '2024-03-01', value: '5.75' },
  ];
  const decisions = extractRateDecisions(obs);
  assert(decisions.length === 1, `Expected 1, got ${decisions.length}`);
});

test('getRateCycle identifies hiking cycle', () => {
  const decisions = [
    { action: 'hike', bps: 25, rate: 5.50, change: 0.25 },
    { action: 'hike', bps: 50, rate: 5.25, change: 0.50 },
    { action: 'cut',  bps: -50, rate: 4.75, change: -0.50 },
  ];
  const cycle = getRateCycle(decisions);
  assert(cycle.type === 'hike', `Expected hike, got ${cycle.type}`);
  assert(cycle.count === 2, `Expected 2, got ${cycle.count}`); // both hikes before cut
});

test('getRateCycle returns unknown for empty input', () => {
  const cycle = getRateCycle([]);
  assert(cycle.type === 'unknown', `Expected unknown, got ${cycle.type}`);
});

test('getRateStance: restrictive when real rate > 2%', () => {
  const stance = getRateStance(5.50, 2.0, 4.0); // real rate = 3.5%
  assert(stance.label === 'Restrictive', `Expected Restrictive, got ${stance.label}`);
});

test('getRateStance: accommodative when real rate < -1%', () => {
  const stance = getRateStance(0.25, 4.0, 4.0); // real rate = -3.75%
  assert(stance.label === 'Accommodative', `Expected Accommodative, got ${stance.label}`);
});

test('getRateStance: unknown when no data', () => {
  const stance = getRateStance(null, null, null);
  assert(stance.label === 'Unknown', `Expected Unknown, got ${stance.label}`);
});

console.log(`\n${passed + failed} tests · ${passed} passed · ${failed} failed\n`);
if (failed > 0) process.exit(1);
