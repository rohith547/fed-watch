import { Calendar, Star } from 'lucide-react';
import { FOMC_MEETINGS, getNextMeeting } from '../lib/fomc';

export default function MeetingCalendar() {
  const next = getNextMeeting();
  const now = new Date();
  const year = now.getFullYear();
  const meetings = FOMC_MEETINGS.filter(m => m.year === year || m.year === year + 1).slice(0, 12);

  return (
    <div className="bg-[#0d1525] border border-white/5 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <Calendar size={14} className="text-blue-400" />
        <h2 className="text-white font-bold text-base">FOMC Schedule</h2>
        <span className="text-xs text-slate-500">8 meetings/year</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {meetings.map(m => {
          const isPast = new Date(m.date) < now;
          const isNext = m.date === next.date;
          return (
            <div
              key={m.date}
              className={`relative p-3 rounded-xl border text-center transition-all ${
                isNext
                  ? 'bg-blue-500/15 border-blue-500/30'
                  : isPast
                  ? 'bg-white/3 border-white/5 opacity-50'
                  : 'bg-white/3 border-white/5'
              }`}
            >
              {isNext && (
                <div className="absolute -top-1.5 left-1/2 -translate-x-1/2">
                  <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full font-medium">Next</span>
                </div>
              )}
              <div className={`text-sm font-bold mt-1 ${isNext ? 'text-blue-300' : isPast ? 'text-slate-500' : 'text-white'}`}>
                {m.label}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
              {m.hasSEP && (
                <div className="text-xs text-purple-400 mt-1 flex items-center justify-center gap-0.5">
                  <Star size={9} /> SEP
                </div>
              )}
              {isPast && !isNext && (
                <div className="text-xs text-slate-600 mt-0.5">Done</div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-600 mt-4">
        ★ SEP = Summary of Economic Projections (dot plot) released · Announcements at 2:00 PM ET
      </p>
    </div>
  );
}
