import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { SUBJECT_ACCENT_META } from '../data/sampleData';
import { StudySession, StudyTask, Subject } from '../types/study';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onAddTaskForSubject: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  sessions,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onAddTaskForSubject,
}: SubjectsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] font-display">
            My Subjects
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Organize your semester courses and track tasks per subject.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Subject</span>
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#5B4FE9] flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] font-display">
            No subjects added yet
          </h3>
          <p className="text-sm text-[#64748B] mt-1.5 max-w-md mx-auto">
            Start by adding your current college courses so you can assign tasks and plan focused study sessions.
          </p>
          <button
            type="button"
            onClick={onAddSubject}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4FE9] text-white text-sm font-semibold hover:bg-[#4B3FD6] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Your First Subject</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {subjects.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completedCount = subjectTasks.filter(
              (t) => t.status === 'Completed'
            ).length;
            const pendingCount = subjectTasks.length - completedCount;
            const sessionCount = sessions.filter(
              (s) => s.subjectId === subject.id
            ).length;
            const pct =
              subjectTasks.length > 0
                ? Math.round((completedCount / subjectTasks.length) * 100)
                : 0;
            const accent = SUBJECT_ACCENT_META[subject.accent] ?? SUBJECT_ACCENT_META.indigo;

            return (
              <article
                key={subject.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-3 h-3 rounded-full shrink-0 ${accent.dot}`}
                        aria-hidden="true"
                      />
                      <h3 className="text-base font-bold text-[#0F172A] font-display truncate">
                        {subject.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditSubject(subject)}
                        aria-label={`Edit ${subject.name}`}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete ${subject.name}`}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed min-h-[2.75rem]">
                    {subject.description || 'No description added for this subject.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1F5F9] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                    <span>
                      <strong className="font-semibold text-[#0F172A]">
                        {subjectTasks.length}
                      </strong>{' '}
                      {subjectTasks.length === 1 ? 'task' : 'tasks'} · {pendingCount} pending ·{' '}
                      {sessionCount} {sessionCount === 1 ? 'session' : 'sessions'}
                    </span>
                    <span className="font-semibold text-[#0F172A]">{pct}%</span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddTaskForSubject(subject.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4FE9] hover:text-[#4338CA] transition-colors pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add task to {subject.name}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
