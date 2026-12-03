import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { StudySession, Subject } from '../types/study';
import { getDurationMinutes, getTodayDateString } from '../utils/date';

interface SessionModalProps {
  isOpen: boolean;
  editingSession: StudySession | null;
  subjects: Subject[];
  onClose: () => void;
  onSave: (data: {
    subjectId: string;
    topic: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => void;
  onCreateSubjectShortcut?: () => void;
}

export function SessionModal({
  isOpen,
  editingSession,
  subjects,
  onClose,
  onSave,
  onCreateSubjectShortcut,
}: SessionModalProps) {
  const [subjectId, setSubjectId] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:30');
  const [errors, setErrors] = useState<{
    subjectId?: string;
    topic?: string;
    date?: string;
    time?: string;
  }>({});

  useEffect(() => {
    if (isOpen) {
      setSubjectId(editingSession?.subjectId ?? subjects[0]?.id ?? '');
      setTopic(editingSession?.topic ?? '');
      setDate(editingSession?.date ?? getTodayDateString());
      setStartTime(editingSession?.startTime ?? '16:00');
      setEndTime(editingSession?.endTime ?? '17:30');
      setErrors({});
    }
  }, [isOpen, editingSession, subjects]);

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
    const nextErrors: typeof errors = {};

    if (!subjectId) nextErrors.subjectId = 'Please select a subject.';
    if (!topic.trim()) nextErrors.topic = 'Please enter a study topic.';
    if (!date) nextErrors.date = 'Please select a date.';
    if (!startTime || !endTime) {
      nextErrors.time = 'Please enter both start and end times.';
    } else if (getDurationMinutes(startTime, endTime) <= 0) {
      nextErrors.time = 'End time must be after start time.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      subjectId,
      topic: topic.trim(),
      date,
      startTime,
      endTime,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <h2
            id="session-modal-title"
            className="text-lg font-semibold text-[#0F172A] font-display"
          >
            {editingSession ? 'Edit Study Session' : 'Plan Study Session'}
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
              Create a subject first so you can assign your study session.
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
                htmlFor="session-subject"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Subject <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="session-subject"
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
                htmlFor="session-topic"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Study Topic <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="session-topic"
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errors.topic) setErrors((prev) => ({ ...prev, topic: undefined }));
                }}
                placeholder="e.g., Dynamic Programming Memoization Practice"
                maxLength={120}
                autoFocus
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
              />
              {errors.topic && (
                <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{errors.topic}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="session-date"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="session-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] tabular-nums focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
              />
              {errors.date && (
                <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{errors.date}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="session-start"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Start Time <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="session-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] tabular-nums focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="session-end"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  End Time <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="session-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] tabular-nums focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
                />
              </div>
            </div>
            {errors.time && (
              <p className="text-xs font-medium text-[#DC2626]">{errors.time}</p>
            )}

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
                {editingSession ? 'Save Changes' : 'Add Session'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
