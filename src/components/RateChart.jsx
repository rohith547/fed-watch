import { useMemo, useState } from 'react';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  Tooltip, ReferenceLine, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { FOMC_MEETINGS } from '../lib/fomc';

const RANGES = ['2Y', '5Y', '10Y', 'ALL'];

function getStartYear(range) {
  const now = new Date().getFullYear();
  if (range === '2Y') return now - 2;
  if (range === '5Y') return now - 5;
  if (range === '10Y') return now - 10;
  return 2000;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d1525] border border-white/10 rounded-xl px-4 py-3 text-xs shadow-2xl">
      <div className="text-slate-400 mb-1">{label}</div>
      <div className="text-white font-bold text-base">{payload[0]?.value?.toFixed(2)}%</div>
      <div className="text-slate-400">Fed Funds Target (Upper)</div>
    </div>
  );
};

export default function RateChart({ rateHistory, loading }) {
  const [range, setRange] = useState('10Y');

  const chartData = useMemo(() => {
    if (!rateHistory.length) return [];
    const startYear = getStartYear(range);
    const filtered = rateHistory.filter(o => {
      const y = parseInt(o.date.split('-')[0]);
      return y >= startYear;
    });
    // Step down sample for ALL (performance)
    const step = range === 'ALL' ? Math.max(1, Math.floor(filtered.length / 500)) : 1;
    return filtered
      .filter((_, i) => i % step === 0)
      .map(o => ({ date: o.date, rate: parseFloat(o.value) }));
  }, [rateHistory, range]);

  // FOMC meeting reference lines (only recent ones)
  const meetingLines = useMemo(() => {
    const startYear = getStartYear(range);
    return FOMC_MEETINGS.filter(m => {
      const y = parseInt(m.date.split('-')[0]);
      return y >= startYear && new Date(m.date) <= new Date();
    });
  }, [range]);

  return (
    <div className="bg-[#0d1525] border border-white/5 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-white font-bold text-base">Fed Funds Rate History</h2>
          <p className="text-xs text-slate-400 mt-0.5">Target upper bound · FRED DFEDTARU</p>
        </div>
        <div className="flex gap-1.5">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                range === r
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-56 bg-white/3 rounded-xl animate-pulse" />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="rateGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e3050" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: '#475569', fontSize: 10 }}
              axisLine={false} tickLine={false}
              tickFormatter={d => d.slice(0, 7)}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: 10 }}
              axisLine={false} tickLine={false}
              tickFormatter={v => `${v}%`}
              domain={['auto', 'auto']}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} />
            {meetingLines.map(m => (
              <ReferenceLine
                key={m.date}
                x={m.date}
                stroke={m.hasSEP ? '#8b5cf6' : '#1e3a5f'}
                strokeDasharray="2 4"
                strokeWidth={1}
              />
            ))}
            <Area
              type="stepAfter"
              dataKey="rate"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#rateGrad)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5"><span className="w-3 h-px bg-blue-500 inline-block" /> Rate</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-px bg-[#8b5cf6] inline-block border-dashed border-t border-[#8b5cf6]" /> SEP meeting</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-px bg-[#1e3a5f] inline-block" /> FOMC meeting</div>
      </div>
    </div>
  );
}
