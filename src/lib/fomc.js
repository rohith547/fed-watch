// FOMC meeting schedule 2025 + 2026 (official Fed calendar)
// SEP = Summary of Economic Projections published (dot plot meetings)
export const FOMC_MEETINGS = [
  // 2025
  { date: '2025-01-29', year: 2025, hasSEP: false, label: 'Jan 2025' },
  { date: '2025-03-19', year: 2025, hasSEP: true,  label: 'Mar 2025' },
  { date: '2025-05-07', year: 2025, hasSEP: false, label: 'May 2025' },
  { date: '2025-06-18', year: 2025, hasSEP: true,  label: 'Jun 2025' },
  { date: '2025-07-30', year: 2025, hasSEP: false, label: 'Jul 2025' },
  { date: '2025-09-17', year: 2025, hasSEP: true,  label: 'Sep 2025' },
  { date: '2025-10-29', year: 2025, hasSEP: false, label: 'Oct 2025' },
  { date: '2025-12-10', year: 2025, hasSEP: true,  label: 'Dec 2025' },
  // 2026
  { date: '2026-01-28', year: 2026, hasSEP: false, label: 'Jan 2026' },
  { date: '2026-03-18', year: 2026, hasSEP: true,  label: 'Mar 2026' },
  { date: '2026-04-29', year: 2026, hasSEP: false, label: 'Apr 2026' },
  { date: '2026-06-10', year: 2026, hasSEP: true,  label: 'Jun 2026' },
  { date: '2026-07-29', year: 2026, hasSEP: false, label: 'Jul 2026' },
  { date: '2026-09-16', year: 2026, hasSEP: true,  label: 'Sep 2026' },
  { date: '2026-10-28', year: 2026, hasSEP: false, label: 'Oct 2026' },
  { date: '2026-12-09', year: 2026, hasSEP: true,  label: 'Dec 2026' },
];

export function getNextMeeting() {
  const now = new Date();
  return FOMC_MEETINGS.find(m => new Date(m.date) >= now) || FOMC_MEETINGS[FOMC_MEETINGS.length - 1];
}

export function getPastMeetings() {
  const now = new Date();
  return FOMC_MEETINGS.filter(m => new Date(m.date) < now);
}

export function getDaysUntil(dateStr) {
  const now = new Date();
  const target = new Date(dateStr);
  target.setHours(14, 0, 0, 0); // FOMC announcement at 2PM ET
  const diff = target - now;
  if (diff < 0) return 0;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
}

// Detect rate decisions from historical DFEDTARU data
export function extractRateDecisions(observations) {
  const decisions = [];
  let prev = null;
  for (const obs of observations) {
    const val = parseFloat(obs.value);
    if (isNaN(val)) continue;
    if (prev !== null && val !== prev) {
      const change = val - prev;
      decisions.push({
        date: obs.date,
        rate: val,
        change: Math.round(change * 100) / 100,
        bps: Math.round(change * 100),
        action: change > 0 ? 'hike' : 'cut',
      });
    }
    prev = val;
  }
  return decisions.reverse(); // most recent first
}

// Derive rate cycle: how many hikes/cuts since last reversal
export function getRateCycle(decisions) {
  if (!decisions.length) return { type: 'unknown', count: 0, totalBps: 0, startRate: 0, currentRate: 0 };
  const latest = decisions[0];
  const cycleType = latest.action;
  let count = 0;
  let totalBps = 0;
  let startRate = null;

  for (const d of decisions) {
    if (d.action !== cycleType) break;
    count++;
    totalBps += d.bps;
    startRate = d.rate - d.change;
  }

  return {
    type: cycleType,
    count,
    totalBps: Math.abs(totalBps),
    startRate: Math.round(startRate * 100) / 100,
    currentRate: latest.rate,
  };
}

// Rate stance signal based on rate + CPI
export function getRateStance(upperBound, cpi, unrate) {
  if (!upperBound || !cpi) return { label: 'Unknown', color: '#6b7280', desc: 'Loading data…' };
  const realRate = upperBound - cpi; // simplified real rate
  if (realRate > 2) return { label: 'Restrictive', color: '#ef4444', desc: `Real rate ${realRate.toFixed(1)}% — policy is tight, weighing on economy` };
  if (realRate > 0) return { label: 'Mildly Restrictive', color: '#f97316', desc: `Real rate ${realRate.toFixed(1)}% — moderately tight, watching data` };
  if (realRate > -1) return { label: 'Neutral', color: '#eab308', desc: `Real rate ${realRate.toFixed(1)}% — roughly neutral` };
  return { label: 'Accommodative', color: '#22c55e', desc: `Real rate ${realRate.toFixed(1)}% — stimulative, supporting growth` };
}
