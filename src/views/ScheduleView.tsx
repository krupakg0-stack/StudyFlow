import { useMemo, useState } from 'react';
import { CalendarClock, Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import { SUBJECT_ACCENT_META } from '../data/sampleData';
import { StudySession, Subject } from '../types/study';
import {
  formatDuration,
  formatFullDate,
  formatRelativeDate,
  formatTime12h,
  getDurationMinutes,
  getTodayDateString,
} from '../utils/date';

interface ScheduleViewProps {
  sessions: StudySession[];
  subjects: Subject[];
  onAddSession: () => void;
  onEditSession: (session: StudySession) => void;
  onDeleteSession: (session: StudySession) => void;
}

export function ScheduleView({
  sessions,
  subjects,
  onAddSession,
  onEditSession,
  onDeleteSession,
}: ScheduleViewProps) {
  const [scope, setScope] = useState<'upcoming' | 'all'>('upcoming');
  const today = getTodayDateString();

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const visibleSessions = useMemo(() => {
    const filtered =
      scope === 'upcoming'
        ? sessions.filter((s) => s.date >= today)
        : sessions;

    return [...filtered].sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [sessions, scope, today]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: StudySession[] }[] = [];
    for (const item of visibleSessions) {
      const last = groups[groups.length - 1];
      if (last && last.date === item.date) {
        last.items.push(item);
      } else {
        groups.push({ date: item.date, items: [item] });
      }
    }
    return groups;
  }, [visibleSessions]);

  const totalMinutesVisible = visibleSessions.reduce(
    (sum, sess) => sum + Math.max(0, getDurationMinutes(sess.startTime, sess.endTime)),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] font-display">
            Study Schedule
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 tabular-nums">
            {visibleSessions.length}{' '}
            {visibleSessions.length === 1 ? 'session' : 'sessions'} scheduled ·{' '}
            {formatDuration(totalMinutesVisible)} total focus time
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="tablist"
            aria-label="Schedule time scope"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2FF]/70 border border-[#E2E8F0]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'upcoming'}
              onClick={() => setScope('upcoming')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                scope === 'upcoming'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Upcoming
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'all'}
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                scope === 'all'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              All Sessions
            </button>
          </div>

          <button
            type="button"
            onClick={onAddSession}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Session</span>
          </button>
        </div>
      </div>

      {groupedByDate.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#5B4FE9] flex items-center justify-center mx-auto mb-4">
            <CalendarClock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] font-display">
            {scope === 'upcoming' && sessions.length > 0
              ? 'No upcoming study sessions'
              : 'No study sessions planned yet'}
          </h3>
          <p className="text-sm text-[#64748B] mt-1.5 max-w-md mx-auto">
            {scope === 'upcoming' && sessions.length > 0
              ? 'Switch to All Sessions to view past sessions or schedule a new block.'
              : 'Schedule focused time slots for your subjects to stay consistent all week.'}
          </p>
          <button
            type="button"
            onClick={onAddSession}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Plan Study Session</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByDate.map((group) => {
            const rel = formatRelativeDate(group.date);
            const full = formatFullDate(group.date);
            const isPast = group.date < today;

            return (
              <section
                key={group.date}
                className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] font-display">
                    <span>{rel === full ? full : `${rel} — ${full}`}</span>
                    {isPast && (
                      <span className="text-xs font-normal text-[#64748B]">
                        · Past
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    {group.items.length}{' '}
                    {group.items.length === 1 ? 'session' : 'sessions'}
                  </span>
                </div>

                <ul className="divide-y divide-[#F1F5F9]">
                  {group.items.map((session) => {
                    const subject = subjectMap.get(session.subjectId);
                    const accent = subject
                      ? SUBJECT_ACCENT_META[subject.accent]
                      : SUBJECT_ACCENT_META.indigo;
                    const duration = getDurationMinutes(
                      session.startTime,
                      session.endTime
                    );

                    return (
                      <li
                        key={session.id}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-[#F8FAFC]/70 transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="sm:w-40 shrink-0">
                            <p className="text-sm font-mono font-medium text-[#0F172A] tabular-nums">
                              {formatTime12h(session.startTime)} –{' '}
                              {formatTime12h(session.endTime)}
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5 flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              <span>{formatDuration(duration)}</span>
                            </p>
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0F172A]">
                              {session.topic}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-[#64748B]">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${accent.dot}`}
                                aria-hidden="true"
                              />
                              <span className="font-medium text-[#334155]">
                                {subject?.name ?? 'General'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditSession(session)}
                            aria-label={`Edit session ${session.topic}`}
                            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSession(session)}
                            aria-label={`Delete session ${session.topic}`}
                            className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
