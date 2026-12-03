import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { StudyTask, Subject, TaskPriority, TaskStatus } from '../types/study';
import { getTodayDateString } from '../utils/date';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    subjectId: string;
    dueDate: string;
    priority: TaskPriority;
    status: TaskStatus;
  }) => void;
  onCreateSubjectShortcut?: () => void;
}

export function TaskModal({
  isOpen,
  editingTask,
  subjects,
  defaultSubjectId,
  onClose,
  onSave,
  onCreateSubjectShortcut,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [errors, setErrors] = useState<{ title?: string; subjectId?: string; dueDate?: string }>(
    {}
  );

  useEffect(() => {
    if (isOpen) {
      setTitle(editingTask?.title ?? '');
      setDescription(editingTask?.description ?? '');
      setSubjectId(
        editingTask?.subjectId ?? defaultSubjectId ?? subjects[0]?.id ?? ''
      );
      setDueDate(editingTask?.dueDate ?? getTodayDateString());
      setPriority(editingTask?.priority ?? 'Medium');
      setStatus(editingTask?.status ?? 'Pending');
      setErrors({});
    }
  }, [isOpen, editingTask, subjects, defaultSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; subjectId?: string; dueDate?: string } = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a task title.';
    }
    if (!subjectId) {
      nextErrors.subjectId = 'Please select a subject.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please choose a due date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      subjectId,
      dueDate,
      priority,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] shadow-xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <h2
            id="task-modal-title"
            className="text-lg font-semibold text-[#0F172A] font-display"
          >
            {editingTask ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-sm text-[#475569]">
              You need at least one subject before creating a task.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#334155] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl hover:bg-[#F1F5F9] transition-colors"
              >
                Cancel
              </button>
              {onCreateSubjectShortcut && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreateSubjectShortcut();
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#5B4FE9] rounded-xl hover:bg-[#4B3FD6] transition-colors"
                >
                  Add a Subject First
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="task-title"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Task Title <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g., Complete Graph Traversal Worksheet"
                maxLength={120}
                autoFocus
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
              />
              {errors.title && (
                <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{errors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-description"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Description <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
              </label>
              <textarea
                id="task-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Assignment details, chapter numbers, or submission notes..."
                maxLength={400}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="task-subject"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Subject <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="task-subject"
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    if (errors.subjectId)
                      setErrors((prev) => ({ ...prev, subjectId: undefined }));
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.subjectId}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-due-date"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Due Date <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    if (errors.dueDate)
                      setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] tabular-nums focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                />
                {errors.dueDate && (
                  <p className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.dueDate}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="task-priority"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Priority
                </label>
                <select
                  id="task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-status"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Status
                </label>
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#334155] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#5B4FE9] rounded-xl hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
              >
                {editingTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
