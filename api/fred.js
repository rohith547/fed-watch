// FRED API serverless proxy — avoids CORS, keeps API key server-side
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'FRED_API_KEY not configured' });

  const { series_id, limit, sort_order, observation_start } = req.query;
  if (!series_id) return res.status(400).json({ error: 'series_id required' });

  const allowedSeries = [
    'DFEDTARU', 'DFEDTARL', 'DFF', 'FEDFUNDS',
    'CPIAUCSL', 'UNRATE', 'T10YIE', 'PCEPILFE',
  ];
  if (!allowedSeries.includes(series_id)) {
    return res.status(400).json({ error: `Series ${series_id} not allowed` });
  }

  const params = new URLSearchParams({
    series_id,
    api_key: apiKey,
    file_type: 'json',
    sort_order: sort_order || 'asc',
    ...(limit ? { limit } : {}),
    ...(observation_start ? { observation_start } : {}),
  });

  try {
    const r = await fetch(`https://api.stlouisfed.org/fred/series/observations?${params}`);
    if (!r.ok) throw new Error(`FRED returned ${r.status}`);
    const data = await r.json();
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ error: e.message });
  }
}
