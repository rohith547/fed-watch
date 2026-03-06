import { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { getNextMeeting, getDaysUntil } from '../lib/fomc';

export default function Hero({ currentRate, cycle, loading }) {
  const next = getNextMeeting();
  const [countdown, setCountdown] = useState(getDaysUntil(next.date));

  useEffect(() => {
    const t = setInterval(() => setCountdown(getDaysUntil(next.date)), 60000);
    return () => clearInterval(t);
  }, [next.date]);

  const upper = currentRate?.upper ?? '—';
  const lower = currentRate?.lower ?? '—';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Current Rate */}
        <div className="lg:col-span-2 bg-[#0d1525] border border-white/5 rounded-2xl p-7">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Fed Funds Target Rate</p>
              {loading ? (
                <div className="h-16 w-48 bg-white/5 rounded-xl animate-pulse" />
              ) : (
                <div className="flex items-end gap-3">
                  <span className="text-6xl font-black text-white">{lower}%</span>
                  <span className="text-3xl font-black text-slate-400 mb-2">– {upper}%</span>
                </div>
              )}
              <p className="text-slate-500 text-sm mt-2">
                Effective Rate: <span className="text-slate-300">{currentRate?.effective ?? '—'}%</span>
                <span className="mx-2">·</span>
                As of <span className="text-slate-300">{currentRate?.asOf ?? '…'}</span>
              </p>
            </div>

            {/* Cycle badge */}
            {cycle && !loading && (
              <div className={`text-center px-4 py-3 rounded-xl border ${
                cycle.type === 'cut'
                  ? 'bg-green-500/10 border-green-500/20 text-green-400'
                  : cycle.type === 'hike'
                  ? 'bg-red-500/10 border-red-500/20 text-red-400'
                  : 'bg-slate-500/10 border-slate-500/20 text-slate-400'
              }`}>
                <div className="text-2xl font-black">{cycle.totalBps}</div>
                <div className="text-xs font-semibold">bps {cycle.type}s</div>
                <div className="text-xs opacity-60 mt-0.5">{cycle.count} moves</div>
              </div>
            )}
          </div>

          {/* Progress bar: rate vs 0–6% range */}
          {currentRate && !loading && (
            <div className="mt-6">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>0%</span>
                <span className="text-slate-300 font-medium">Current: {upper}%</span>
                <span>6%</span>
              </div>
              <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min((upper / 6) * 100, 100)}%`,
                    background: upper > 4 ? '#ef4444' : upper > 2 ? '#f97316' : '#22c55e',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Next Meeting Countdown */}
        <div className="bg-[#0d1525] border border-blue-500/10 rounded-2xl p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Calendar size={13} />
              Next FOMC Meeting
            </div>
            <div className="text-white font-bold text-xl mb-1">{next.label}</div>
            <div className="text-slate-400 text-sm">
              {new Date(next.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            {next.hasSEP && (
              <div className="mt-2 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/20">
                📊 Dot Plot / SEP Released
              </div>
            )}
          </div>

          {countdown && (
            <div className="mt-6">
              <div className="flex items-center gap-1 text-xs text-slate-400 mb-3">
                <Clock size={11} />
                <span>Decision at 2:00 PM ET</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: countdown.days, label: 'Days' },
                  { value: countdown.hours, label: 'Hours' },
                  { value: countdown.minutes, label: 'Min' },
                ].map(({ value, label }) => (
                  <div key={label} className="bg-blue-500/10 rounded-xl p-3 text-center border border-blue-500/15">
                    <div className="text-2xl font-black text-blue-300">{String(value).padStart(2, '0')}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
