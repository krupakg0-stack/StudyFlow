import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
} from 'lucide-react';
import { SUBJECT_ACCENT_META } from '../data/sampleData';
import { NavSection, StudySession, StudyTask, Subject } from '../types/study';
import {
  formatDuration,
  formatRelativeDate,
  formatTime12h,
  getDueUrgencyLabel,
  getDurationMinutes,
  getTodayDateString,
  isTaskOverdue,
} from '../utils/date';

interface DashboardViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onOpenNewTask: () => void;
  onOpenNewSession: () => void;
  onEditTask: (task: StudyTask) => void;
  onToggleTaskComplete: (taskId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  subjects,
  tasks,
  sessions,
  onOpenNewTask,
  onOpenNewSession,
  onEditTask,
  onToggleTaskComplete,
  onNavigate,
}: DashboardViewProps) {
  const today = getTodayDateString();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const notStartedTasks = tasks.filter((t) => t.status === 'Pending').length;
  const pendingTasks = totalTasks - completedTasks;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const todaySessions = sessions
    .filter((s) => s.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'Completed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const recentTasks = [...tasks]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#EEF2FF] via-[#F5F3FF] to-[#E0F2FE] border border-[#DCE3F8] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] font-display">
            Welcome back! Ready to plan your study day?
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Stay on top of assignments, focus blocks, and upcoming deadlines across your{' '}
            <span className="font-semibold text-[#0F172A] tabular-nums">
              {subjects.length}
            </span>{' '}
            {subjects.length === 1 ? 'subject' : 'subjects'}.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Task</span>
        </button>
      </section>

      {/* Summary KPI Cards */}
      <section aria-label="Study Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#475569]">Total Tasks</span>
            <ListTodo className="w-4 h-4 text-[#5B4FE9]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] font-display tabular-nums">
            {totalTasks}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Across all enrolled subjects
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#475569]">Pending Tasks</span>
            <Clock className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] font-display tabular-nums">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {notStartedTasks} not started · {inProgressTasks} in progress
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#475569]">Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] font-display tabular-nums">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {completionPct}% overall completion
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#475569]">Total Subjects</span>
            <BookOpen className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] font-display tabular-nums">
            {subjects.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {todaySessions.length} {todaySessions.length === 1 ? 'session' : 'sessions'} today
          </p>
        </div>
      </section>

      {/* Overall Task Completion Indicator */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A] font-display">
              Overall Task Progress
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-2xl font-bold text-[#5B4FE9] font-display tabular-nums">
              {completionPct}%
            </span>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View detailed progress</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          className="h-3 w-full rounded-full bg-[#EEF2FF] overflow-hidden"
          role="progressbar"
          aria-valuenow={completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion percentage"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5B4FE9] to-[#0284C7] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </section>

      {/* Main Two-Column Grid: Today's Schedule + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Study Schedule */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] font-display">
                Today&apos;s Study Schedule
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Chronological focus sessions planned for today
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenNewSession}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Plan Session</span>
            </button>
          </div>

          {todaySessions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <CalendarClock className="w-8 h-8 text-[#94A3B8] mb-2.5" aria-hidden="true" />
              <p className="text-sm font-medium text-[#334155]">
                No study sessions planned for today
              </p>
              <p className="text-xs text-[#64748B] mt-1 max-w-xs">
                Block focused time for a subject to build steady momentum.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] mt-2">
              {todaySessions.map((session) => {
                const subject = subjectMap.get(session.subjectId);
                const accent = subject
                  ? SUBJECT_ACCENT_META[subject.accent]
                  : SUBJECT_ACCENT_META.indigo;
                const duration = getDurationMinutes(session.startTime, session.endTime);

                return (
                  <li
                    key={session.id}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {session.topic}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                        <span className={`font-medium ${accent.text}`}>
                          {subject?.name ?? 'General'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDuration(duration)}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-medium text-[#334155] tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                      {formatTime12h(session.startTime)} – {formatTime12h(session.endTime)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-auto pt-4 border-t border-[#F1F5F9]">
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors"
            >
              <span>Open full schedule</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] font-display">
                Upcoming Deadlines
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Next incomplete tasks sorted by due date
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Manage tasks</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mb-2.5" aria-hidden="true" />
              <p className="text-sm font-medium text-[#334155]">
                All caught up! No upcoming deadlines
              </p>
              <p className="text-xs text-[#64748B] mt-1 max-w-xs">
                Add a new task whenever a new assignment or exam date comes up.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] mt-2">
              {upcomingDeadlines.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const overdue = isTaskOverdue(task.dueDate, task.status);
                const urgency = getDueUrgencyLabel(task.dueDate, task.status);

                return (
                  <li
                    key={task.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="text-left text-sm font-semibold text-[#0F172A] hover:text-[#5B4FE9] transition-colors truncate block max-w-full"
                      >
                        {task.title}
                      </button>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                        <span>{subject?.name ?? 'General'}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${
                            task.priority === 'High'
                              ? 'text-[#DC2626]'
                              : task.priority === 'Medium'
                                ? 'text-[#D97706]'
                                : 'text-[#475569]'
                          }`}
                        >
                          {task.priority} priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.status}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`block text-xs font-semibold tabular-nums ${
                          overdue
                            ? 'text-[#DC2626]'
                            : urgency === 'Due today'
                              ? 'text-[#D97706]'
                              : 'text-[#0F172A]'
                        }`}
                      >
                        {formatRelativeDate(task.dueDate)}
                      </span>
                      {urgency && (
                        <span
                          className={`text-[11px] font-medium ${
                            overdue ? 'text-[#DC2626]' : 'text-[#D97706]'
                          }`}
                        >
                          {urgency}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Tasks with Quick Completion Toggle */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A] font-display">
              Recent Tasks
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Check off completed assignments or click a title to edit details
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View all tasks</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {recentTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-[#334155]">No tasks added yet</p>
            <p className="text-xs text-[#64748B] mt-1">
              Click &ldquo;Add New Task&rdquo; above to track your first assignment.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9] mt-2">
            {recentTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              const isDone = task.status === 'Completed';

              return (
                <li
                  key={task.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => onToggleTaskComplete(task.id)}
                      aria-label={`Mark "${task.title}" as ${isDone ? 'pending' : 'completed'}`}
                      className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#5B4FE9] focus:ring-[#5B4FE9] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className={`text-left text-sm font-medium transition-colors truncate block max-w-full ${
                          isDone
                            ? 'line-through text-[#94A3B8]'
                            : 'text-[#0F172A] hover:text-[#5B4FE9]'
                        }`}
                      >
                        {task.title}
                      </button>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] mt-0.5">
                        <span>{subject?.name ?? 'General'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Due {formatRelativeDate(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.priority}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'text-[#16A34A]'
                        : task.status === 'In Progress'
                          ? 'text-[#0284C7]'
                          : 'text-[#64748B]'
                    }`}
                  >
                    {task.status}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
