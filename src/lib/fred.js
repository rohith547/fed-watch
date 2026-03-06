const BASE = '/api/fred';

async function fetchSeries(seriesId, params = {}) {
  const query = new URLSearchParams({ series_id: seriesId, ...params });
  const res = await fetch(`${BASE}?${query}`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`FRED ${seriesId}: HTTP ${res.status}`);
  const data = await res.json();
  if (!data.observations) throw new Error(`FRED ${seriesId}: no observations`);
  return data.observations.filter(o => o.value !== '.');
}

export async function getCurrentRate() {
  const [upper, lower, effective] = await Promise.all([
    fetchSeries('DFEDTARU', { limit: 1, sort_order: 'desc' }),
    fetchSeries('DFEDTARL', { limit: 1, sort_order: 'desc' }),
    fetchSeries('DFF',      { limit: 1, sort_order: 'desc' }),
  ]);
  return {
    upper: parseFloat(upper[0]?.value ?? 0),
    lower: parseFloat(lower[0]?.value ?? 0),
    effective: parseFloat(effective[0]?.value ?? 0),
    asOf: upper[0]?.date,
  };
}

export async function getRateHistory(startDate = '2015-01-01') {
  return fetchSeries('DFEDTARU', { observation_start: startDate, sort_order: 'asc' });
}

export async function getEffectiveRateHistory(startDate = '2015-01-01') {
  return fetchSeries('DFF', { observation_start: startDate, sort_order: 'asc' });
}

export async function getMacroContext() {
  const start = new Date();
  start.setFullYear(start.getFullYear() - 1);
  const startDate = start.toISOString().split('T')[0];

  const [cpiObs, unrateObs, t10yieObs, pcePctObs] = await Promise.allSettled([
    fetchSeries('CPIAUCSL', { limit: 13, sort_order: 'desc' }),           // CPI monthly
    fetchSeries('UNRATE',   { limit: 1,  sort_order: 'desc' }),           // Unemployment
    fetchSeries('T10YIE',   { limit: 1,  sort_order: 'desc' }),           // 10yr inflation exp
    fetchSeries('PCEPILFE', { limit: 13, sort_order: 'desc' }),           // Core PCE
  ]);

  const cpiData = cpiObs.status === 'fulfilled' ? cpiObs.value : [];
  const unrateData = unrateObs.status === 'fulfilled' ? unrateObs.value : [];
  const t10yieData = t10yieObs.status === 'fulfilled' ? t10yieObs.value : [];
  const pceData = pcePctObs.status === 'fulfilled' ? pcePctObs.value : [];

  // YoY CPI
  let cpiYoY = null;
  if (cpiData.length >= 13) {
    const latest = parseFloat(cpiData[0].value);
    const yearAgo = parseFloat(cpiData[12].value);
    cpiYoY = Math.round(((latest - yearAgo) / yearAgo) * 10000) / 100;
  }

  // YoY Core PCE
  let pceYoY = null;
  if (pceData.length >= 13) {
    const latest = parseFloat(pceData[0].value);
    const yearAgo = parseFloat(pceData[12].value);
    pceYoY = Math.round(((latest - yearAgo) / yearAgo) * 10000) / 100;
  }

  return {
    cpiYoY,
    cpiAsOf: cpiData[0]?.date,
    unrate: parseFloat(unrateData[0]?.value ?? null),
    unrateAsOf: unrateData[0]?.date,
    inflationExp: parseFloat(t10yieData[0]?.value ?? null),
    pceYoY,
    pceAsOf: pceData[0]?.date,
  };
}
