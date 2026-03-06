import './index.css';
import { Analytics } from '@vercel/analytics/react';
import { useFedData } from './lib/useFedData';
import Header from './components/Header';
import Hero from './components/Hero';
import RateChart from './components/RateChart';
import RateDecisions from './components/RateDecisions';
import MacroContext from './components/MacroContext';
import MeetingCalendar from './components/MeetingCalendar';
import ErrorBanner from './components/ErrorBanner';

export default function App() {
  const { loading, error, currentRate, rateHistory, decisions, cycle, macro, lastUpdated, refresh } = useFedData();

  return (
    <div className="min-h-screen bg-[#060a14]">
      <Header lastUpdated={lastUpdated} loading={loading} onRefresh={refresh} />
      <ErrorBanner error={error} onRetry={refresh} />

      <Hero currentRate={currentRate} cycle={cycle} loading={loading} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 space-y-5">
        {/* Rate chart — full width */}
        <RateChart rateHistory={rateHistory} loading={loading} />

        {/* Meeting calendar — full width */}
        <MeetingCalendar />

        {/* Side by side: decisions + macro */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <RateDecisions decisions={decisions} loading={loading} />
          <MacroContext macro={macro} currentRate={currentRate} loading={loading} />
        </div>

        {/* Data attribution */}
        <div className="text-center text-xs text-slate-600 pb-4">
          Data: FRED (St. Louis Fed) · DFEDTARU · DFEDTARL · DFF · CPIAUCSL · PCEPILFE · UNRATE · T10YIE
          <br />
          Not financial advice. For informational purposes only.
        </div>
      </main>
      <Analytics />
    </div>
  );
}
