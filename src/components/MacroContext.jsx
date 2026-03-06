import { getRateStance } from '../lib/fomc';
import { Target, Percent, Users, TrendingUp } from 'lucide-react';

function MacroCard({ icon: Icon, label, value, subtext, color }) {
  return (
    <div className="bg-[#0d1525] border border-white/5 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-wider">
          <Icon size={12} />
          {label}
        </div>
      </div>
      <div className="text-2xl font-black" style={{ color: color ?? '#fff' }}>
        {value ?? '—'}
      </div>
      {subtext && <div className="text-xs text-slate-500 mt-1">{subtext}</div>}
    </div>
  );
}

export default function MacroContext({ macro, currentRate, loading }) {
  const stance = getRateStance(
    currentRate?.upper,
    macro?.cpiYoY,
    macro?.unrate
  );

  return (
    <div className="space-y-5">
      {/* Stance banner */}
      <div
        className="rounded-2xl p-5 border"
        style={{
          background: stance.color + '10',
          borderColor: stance.color + '25',
        }}
      >
        <div className="text-xs uppercase tracking-widest mb-1" style={{ color: stance.color }}>
          Policy Stance
        </div>
        <div className="text-xl font-black text-white">{stance.label}</div>
        <div className="text-sm text-slate-400 mt-1">{stance.desc}</div>
        <div className="text-xs text-slate-500 mt-2">
          Fed target: 2% inflation · Current CPI: {macro?.cpiYoY ?? '—'}%
        </div>
      </div>

      {/* Macro grid */}
      <div className="grid grid-cols-2 gap-3">
        <MacroCard
          icon={Percent}
          label="CPI YoY"
          value={macro?.cpiYoY != null ? `${macro.cpiYoY}%` : null}
          subtext={`As of ${macro?.cpiAsOf ?? '…'}`}
          color={macro?.cpiYoY > 3 ? '#ef4444' : macro?.cpiYoY > 2 ? '#f97316' : '#22c55e'}
        />
        <MacroCard
          icon={Target}
          label="Core PCE"
          value={macro?.pceYoY != null ? `${macro.pceYoY}%` : null}
          subtext="Fed preferred gauge"
          color={macro?.pceYoY > 3 ? '#ef4444' : macro?.pceYoY > 2 ? '#f97316' : '#22c55e'}
        />
        <MacroCard
          icon={Users}
          label="Unemployment"
          value={macro?.unrate != null ? `${macro.unrate}%` : null}
          subtext={`As of ${macro?.unrateAsOf ?? '…'}`}
          color={macro?.unrate < 4 ? '#3b82f6' : '#22c55e'}
        />
        <MacroCard
          icon={TrendingUp}
          label="10Y Inflation Exp"
          value={macro?.inflationExp != null ? `${macro.inflationExp.toFixed(2)}%` : null}
          subtext="Breakeven rate"
          color="#a78bfa"
        />
      </div>
    </div>
  );
}
