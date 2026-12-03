import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUBJECT_ACCENT_META } from '../data/sampleData';
import { Subject, SubjectAccent } from '../types/study';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  existingNames: string[];
  onClose: () => void;
  onSave: (data: { name: string; description: string; accent: SubjectAccent }) => void;
}

const ACCENT_OPTIONS: SubjectAccent[] = ['indigo', 'sky', 'violet', 'teal', 'amber', 'rose'];

export function SubjectModal({
  isOpen,
  editingSubject,
  existingNames,
  onClose,
  onSave,
}: SubjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accent, setAccent] = useState<SubjectAccent>('indigo');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(editingSubject?.name ?? '');
      setDescription(editingSubject?.description ?? '');
      setAccent(editingSubject?.accent ?? 'indigo');
      setError('');
    }
  }, [isOpen, editingSubject]);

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
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a subject name.');
      return;
    }
    if (trimmed.length < 2) {
      setError('Subject name must be at least 2 characters.');
      return;
    }
    const isDuplicate = existingNames.some(
      (n) =>
        n.toLowerCase() === trimmed.toLowerCase() &&
        n.toLowerCase() !== editingSubject?.name.toLowerCase()
    );
    if (isDuplicate) {
      setError('A subject with this name already exists.');
      return;
    }
    onSave({
      name: trimmed,
      description: description.trim(),
      accent,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <h2
            id="subject-modal-title"
            className="text-lg font-semibold text-[#0F172A] font-display"
          >
            {editingSubject ? 'Edit Subject' : 'Add New Subject'}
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="subject-name"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Subject Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Operating Systems"
              maxLength={80}
              autoFocus
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{error}</p>}
          </div>

          <div>
            <label
              htmlFor="subject-description"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Description <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
            </label>
            <textarea
              id="subject-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topics covered, course code, or professor notes..."
              maxLength={240}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20 resize-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#0F172A] mb-2">
              Color Accent
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const meta = SUBJECT_ACCENT_META[opt];
                const isSelected = accent === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAccent(opt)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-[#5B4FE9] bg-[#EEF2FF] text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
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
              {editingSubject ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
