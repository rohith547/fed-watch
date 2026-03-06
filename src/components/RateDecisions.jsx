import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

export default function RateDecisions({ decisions, loading }) {
  if (loading) return (
    <div className="bg-[#0d1525] border border-white/5 rounded-2xl p-6">
      <div className="h-5 w-40 bg-white/5 rounded animate-pulse mb-4" />
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-10 bg-white/3 rounded-lg mb-2 animate-pulse" />
      ))}
    </div>
  );

  const recent = decisions.slice(0, 12);

  return (
    <div className="bg-[#0d1525] border border-white/5 rounded-2xl p-6">
      <h2 className="text-white font-bold text-base mb-1">Rate Decisions</h2>
      <p className="text-xs text-slate-400 mb-5">Most recent FOMC rate changes</p>

      <div className="space-y-2">
        {recent.map((d, i) => {
          const isHike = d.action === 'hike';
          const Icon = isHike ? TrendingUp : TrendingDown;
          return (
            <div
              key={d.date + i}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                isHike
                  ? 'bg-red-500/5 border-red-500/10'
                  : 'bg-green-500/5 border-green-500/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon size={14} className={isHike ? 'text-red-400' : 'text-green-400'} />
                <div>
                  <div className="text-white text-sm font-medium">
                    {isHike ? '+' : ''}{d.bps} bps {isHike ? 'hike' : 'cut'}
                  </div>
                  <div className="text-slate-500 text-xs">{d.date}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-bold text-sm">{d.rate.toFixed(2)}%</div>
                <div className="text-slate-500 text-xs">new rate</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
