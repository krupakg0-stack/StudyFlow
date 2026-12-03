import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  StudyTask,
  Subject,
  TaskPriority,
  TaskStatus,
} from '../types/study';
import {
  formatRelativeDate,
  getDueUrgencyLabel,
  isTaskOverdue,
} from '../utils/date';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onAddTask: () => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onToggleTaskComplete: (taskId: string) => void;
  onChangeTaskStatus: (taskId: string, status: TaskStatus) => void;
}

const STATUS_TABS: ('All' | TaskStatus)[] = [
  'All',
  'Pending',
  'In Progress',
  'Completed',
];

export function TasksView({
  tasks,
  subjects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTaskComplete,
  onChangeTaskStatus,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (q) {
          const matchesTitle = task.title.toLowerCase().includes(q);
          const matchesDesc = task.description.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc) return false;
        }
        if (subjectFilter !== 'All' && task.subjectId !== subjectFilter) {
          return false;
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false;
        }
        if (statusFilter !== 'All' && task.status !== statusFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        return sortDirection === 'asc' ? cmp : -cmp;
      });
  }, [tasks, searchQuery, subjectFilter, priorityFilter, statusFilter, sortDirection]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    subjectFilter !== 'All' ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSubjectFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] font-display">
            My Tasks
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 tabular-nums">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total ·{' '}
            {tasks.filter((t) => t.status === 'Completed').length} completed
          </p>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Task</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title..."
              aria-label="Search tasks by title"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-10 pr-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            >
              <option value="All">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'All' | TaskPriority)
              }
              aria-label="Filter by priority"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() =>
                setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
              }
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5B4FE9]" aria-hidden="true" />
              <span>{sortDirection === 'asc' ? 'Due Soonest' : 'Due Latest'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="tablist"
            aria-label="Filter tasks by status"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors whitespace-nowrap"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Tasks List / Table */}
      {tasks.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#5B4FE9] flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] font-display">
            No tasks created yet
          </h3>
          <p className="text-sm text-[#64748B] mt-1.5 max-w-md mx-auto">
            Add assignments, lab reports, or exam prep items to stay ahead of your deadlines.
          </p>
          <button
            type="button"
            onClick={onAddTask}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Your First Task</span>
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No tasks match your current filters
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            Try clearing your search query or changing the selected subject, priority, or status.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3 pl-5 pr-2 w-10">
                    <span className="sr-only">Done</span>
                  </th>
                  <th className="py-3 px-3">Task</th>
                  <th className="py-3 px-3">Subject</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {filteredTasks.map((task) => {
                  const subject = subjectMap.get(task.subjectId);
                  const isDone = task.status === 'Completed';
                  const overdue = isTaskOverdue(task.dueDate, task.status);
                  const urgency = getDueUrgencyLabel(task.dueDate, task.status);

                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-[#F8FAFC]/80 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-2 align-top">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleTaskComplete(task.id)}
                          aria-label={`Mark "${task.title}" as ${isDone ? 'pending' : 'completed'}`}
                          className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#5B4FE9] focus:ring-[#5B4FE9] cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3 max-w-xs">
                        <p
                          className={`font-semibold ${
                            isDone ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-[#334155] whitespace-nowrap">
                        {subject?.name ?? 'General'}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                        <span
                          className={`font-medium ${
                            overdue
                              ? 'text-[#DC2626]'
                              : urgency === 'Due today'
                                ? 'text-[#D97706]'
                                : 'text-[#334155]'
                          }`}
                        >
                          {formatRelativeDate(task.dueDate)}
                        </span>
                        {urgency && (
                          <span
                            className={`block text-[11px] ${
                              overdue ? 'text-[#DC2626]' : 'text-[#D97706]'
                            }`}
                          >
                            {urgency}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            task.priority === 'High'
                              ? 'text-[#DC2626]'
                              : task.priority === 'Medium'
                                ? 'text-[#D97706]'
                                : 'text-[#475569]'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            onChangeTaskStatus(task.id, e.target.value as TaskStatus)
                          }
                          aria-label={`Change status for ${task.title}`}
                          className={`rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold focus:border-[#5B4FE9] focus:outline-none ${
                            isDone
                              ? 'text-[#16A34A]'
                              : task.status === 'In Progress'
                                ? 'text-[#0284C7]'
                                : 'text-[#475569]'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            aria-label={`Edit ${task.title}`}
                            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            aria-label={`Delete ${task.title}`}
                            className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List */}
          <ul className="divide-y divide-[#F1F5F9] md:hidden">
            {filteredTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              const isDone = task.status === 'Completed';
              const overdue = isTaskOverdue(task.dueDate, task.status);

              return (
                <li key={task.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => onToggleTaskComplete(task.id)}
                      aria-label={`Mark "${task.title}" as ${isDone ? 'pending' : 'completed'}`}
                      className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#5B4FE9] focus:ring-[#5B4FE9] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          isDone ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-[#64748B] mt-1">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] mt-2">
                        <span className="font-medium text-[#334155]">
                          {subject?.name ?? 'General'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`tabular-nums ${
                            overdue ? 'text-[#DC2626] font-semibold' : ''
                          }`}
                        >
                          {formatRelativeDate(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            task.priority === 'High'
                              ? 'text-[#DC2626]'
                              : task.priority === 'Medium'
                                ? 'text-[#D97706]'
                                : 'text-[#475569]'
                          }`}
                        >
                          {task.priority} priority
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pl-7">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onChangeTaskStatus(task.id, e.target.value as TaskStatus)
                      }
                      aria-label={`Change status for ${task.title}`}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#334155]"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit ${task.title}`}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task)}
                        aria-label={`Delete ${task.title}`}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
