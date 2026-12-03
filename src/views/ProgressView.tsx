import { BarChart3, CheckCircle2, Clock, ListTodo, Plus } from 'lucide-react';
import { SUBJECT_ACCENT_META } from '../data/sampleData';
import { StudySession, StudyTask, Subject } from '../types/study';
import { formatDuration, getDurationMinutes } from '../utils/date';

interface ProgressViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onAddTask: () => void;
}

export function ProgressView({
  subjects,
  tasks,
  sessions,
  onAddTask,
}: ProgressViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const notStartedTasks = tasks.filter((t) => t.status === 'Pending').length;
  const pendingTasks = totalTasks - completedTasks;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const subjectStats = subjects.map((subject) => {
    const subTasks = tasks.filter((t) => t.subjectId === subject.id);
    const done = subTasks.filter((t) => t.status === 'Completed').length;
    const active = subTasks.filter((t) => t.status === 'In Progress').length;
    const todo = subTasks.filter((t) => t.status === 'Pending').length;
    const total = subTasks.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const studyMinutes = sessions
      .filter((s) => s.subjectId === subject.id)
      .reduce(
        (sum, s) => sum + Math.max(0, getDurationMinutes(s.startTime, s.endTime)),
        0
      );

    return {
      subject,
      total,
      done,
      active,
      todo,
      pending: total - done,
      pct,
      studyMinutes,
    };
  });

  // SVG Ring math
  const ringRadius = 60;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (completionPct / 100) * ringCircumference;

  // Bar chart max scale
  const maxSubjectTasks = Math.max(
    1,
    ...subjectStats.map((s) => s.total)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] font-display">
            Progress Tracking
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Live task completion metrics and subject-wise breakdown.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Task</span>
        </button>
      </div>

      {/* Key Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#475569]">Total Tasks</span>
            <ListTodo className="w-4 h-4 text-[#5B4FE9]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A] font-display tabular-nums">
            {totalTasks}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#475569]">Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#16A34A] font-display tabular-nums">
            {completedTasks}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#475569]">Pending Tasks</span>
            <Clock className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A] font-display tabular-nums">
            {pendingTasks}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#475569]">Completion Rate</span>
            <BarChart3 className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#5B4FE9] font-display tabular-nums">
            {completionPct}%
          </p>
        </div>
      </section>

      {totalTasks === 0 && subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center">
          <BarChart3 className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-[#0F172A] font-display">
            No progress data available yet
          </h3>
          <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">
            Add subjects and tasks to visualize your completion rate and subject-level progress.
          </p>
        </div>
      ) : (
        <>
          {/* Two-Column Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Overall Ring + Status Distribution */}
            <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2E8F0] p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A] font-display">
                  Overall Completion
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Status breakdown across all tasks
                </p>
              </div>

              <div className="my-6 flex items-center justify-center">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg
                    width="160"
                    height="160"
                    viewBox="0 0 160 160"
                    className="-rotate-90"
                    aria-label={`Overall completion ${completionPct}%`}
                  >
                    <circle
                      cx="80"
                      cy="80"
                      r={ringRadius}
                      fill="none"
                      stroke="#EEF2FF"
                      strokeWidth="14"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r={ringRadius}
                      fill="none"
                      stroke="#5B4FE9"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-bold text-[#0F172A] font-display tabular-nums">
                      {completionPct}%
                    </span>
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {completedTasks}/{totalTasks} done
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#F1F5F9]">
                {[
                  { label: 'Completed', count: completedTasks, color: 'bg-[#16A34A]' },
                  { label: 'In Progress', count: inProgressTasks, color: 'bg-[#0284C7]' },
                  { label: 'Pending', count: notStartedTasks, color: 'bg-[#94A3B8]' },
                ].map((row) => {
                  const pct =
                    totalTasks > 0 ? Math.round((row.count / totalTasks) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#334155]">{row.label}</span>
                        <span className="font-semibold text-[#0F172A] tabular-nums">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.color} transition-all duration-300`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Visual Subject Comparison Chart */}
            <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2E8F0] p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-base font-semibold text-[#0F172A] font-display">
                    Tasks by Subject Chart
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Completed versus remaining workload per subject
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs text-[#475569]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#5B4FE9]" aria-hidden="true" />
                    <span>Completed</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#BAE6FD]" aria-hidden="true" />
                    <span>Pending</span>
                  </span>
                </div>
              </div>

              {subjectStats.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-12 text-sm text-[#64748B]">
                  Add subjects to view subject-level chart comparison.
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center space-y-4">
                  {subjectStats.map((item) => {
                    const completedWidth =
                      (item.done / maxSubjectTasks) * 100;
                    const pendingWidth =
                      (item.pending / maxSubjectTasks) * 100;

                    return (
                      <div key={item.subject.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="font-semibold text-[#0F172A] truncate">
                            {item.subject.name}
                          </span>
                          <span className="text-[#475569] tabular-nums shrink-0">
                            {item.done} completed · {item.pending} pending
                          </span>
                        </div>
                        <div
                          className="h-6 w-full rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-0.5 flex items-center gap-0.5 overflow-hidden"
                          role="img"
                          aria-label={`${item.subject.name}: ${item.done} completed, ${item.pending} pending`}
                        >
                          {item.done > 0 && (
                            <div
                              className="h-full rounded-md bg-[#5B4FE9] transition-all duration-300"
                              style={{ width: `${completedWidth}%` }}
                            />
                          )}
                          {item.pending > 0 && (
                            <div
                              className="h-full rounded-md bg-[#BAE6FD] transition-all duration-300"
                              style={{ width: `${pendingWidth}%` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Subject-wise Detailed Progress Table */}
          <section className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0]">
              <h3 className="text-base font-semibold text-[#0F172A] font-display">
                Subject-wise Task Progress
              </h3>
            </div>

            {subjectStats.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                No subjects created yet.
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                {subjectStats.map((item) => {
                  const accent =
                    SUBJECT_ACCENT_META[item.subject.accent] ??
                    SUBJECT_ACCENT_META.indigo;

                  return (
                    <div
                      key={item.subject.id}
                      className="px-6 py-4 grid grid-cols-1 md:grid-cols-12 items-center gap-4"
                    >
                      <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${accent.dot}`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-[#0F172A] truncate">
                          {item.subject.name}
                        </span>
                      </div>

                      <div className="md:col-span-4">
                        <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-5 text-xs text-[#475569] tabular-nums">
                        <span>
                          {item.done}/{item.total} tasks
                        </span>
                        <span>
                          {formatDuration(item.studyMinutes)} planned
                        </span>
                        <span className="font-bold text-[#0F172A] w-10 text-right">
                          {item.pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
