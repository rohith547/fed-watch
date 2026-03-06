import { RefreshCw, ExternalLink, Activity } from 'lucide-react';

export default function Header({ lastUpdated, loading, onRefresh }) {
  return (
    <header className="border-b border-white/5 bg-[#060a14]/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Activity size={15} className="text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-white font-bold text-sm">Fed Watch</h1>
              <span className="text-xs text-slate-500">by Priced In</span>
            </div>
            <p className="text-xs text-slate-500">Federal Reserve Policy Tracker</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {lastUpdated && (
            <span className="hidden sm:block text-xs text-slate-500">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-sm transition-colors disabled:opacity-40"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Loading…' : 'Refresh'}
          </button>
          <a
            href="https://pricedinhq.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            <ExternalLink size={11} /> Priced In
          </a>
        </div>
      </div>
    </header>
  );
}
