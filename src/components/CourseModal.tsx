import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Course, CourseFormData } from '../types/attendance';

interface CourseModalProps {
  isOpen: boolean;
  editingCourse: Course | null;
  onClose: () => void;
  onSave: (data: CourseFormData) => void;
}

/**
 * Responsive dialog (bottom sheet on mobile, centered modal on desktop)
 * for adding or editing a course with strict validation and numeric keypad support.
 */
export function CourseModal({ isOpen, editingCourse, onClose, onSave }: CourseModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [attended, setAttended] = useState('0');
  const [total, setTotal] = useState('0');
  const [target, setTarget] = useState('75');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingCourse) {
      setName(editingCourse.name);
      setCode(editingCourse.code);
      setAttended(String(editingCourse.attended));
      setTotal(String(editingCourse.total));
      setTarget(String(editingCourse.target));
    } else {
      setName('');
      setCode('');
      setAttended('0');
      setTotal('0');
      setTarget('75');
    }
    setError(null);
  }, [isOpen, editingCourse]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Subject Name is required.');
      return;
    }

    const attendedNum = Number(attended);
    const totalNum = Number(total);
    const targetNum = Number(target);

    if (attended.trim() === '' || !Number.isInteger(attendedNum) || attendedNum < 0) {
      setError('Classes Attended must be a whole number of 0 or greater.');
      return;
    }

    if (total.trim() === '' || !Number.isInteger(totalNum) || totalNum < 0) {
      setError('Total Classes Held must be a whole number of 0 or greater.');
      return;
    }

    if (attendedNum > totalNum) {
      setError('Classes Attended cannot exceed Total Classes Held.');
      return;
    }

    if (target.trim() === '' || !Number.isFinite(targetNum) || targetNum < 1 || targetNum > 100) {
      setError('Target Attendance % must be between 1 and 100.');
      return;
    }

    onSave({
      name: trimmedName,
      code: code.trim().toUpperCase(),
      attended: attendedNum,
      total: totalNum,
      target: Math.round(targetNum),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6">
        {/* Mobile sheet drag-handle affordance */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-4">
          <h2 id="course-modal-title" className="text-lg font-semibold text-slate-900">
            {editingCourse ? 'Edit Course' : 'Add Course'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="-mr-1.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:mr-0 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 sm:mt-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="subject-name" className="block text-sm font-medium text-slate-700">
              Subject Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Data Structures & Algorithms"
              className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="course-code" className="block text-sm font-medium text-slate-700">
              Course Code <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="course-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., CS201"
              className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <div>
              <label htmlFor="classes-attended" className="block text-xs font-medium text-slate-700 sm:text-sm">
                Attended <span className="text-rose-600">*</span>
              </label>
              <input
                id="classes-attended"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                required
                value={attended}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || Number(val) >= 0) {
                    setAttended(val);
                    if (error) setError(null);
                  }
                }}
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base text-slate-900 tabular-nums focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="classes-total" className="block text-xs font-medium text-slate-700 sm:text-sm">
                Total Held <span className="text-rose-600">*</span>
              </label>
              <input
                id="classes-total"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                required
                value={total}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || Number(val) >= 0) {
                    setTotal(val);
                    if (error) setError(null);
                  }
                }}
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base text-slate-900 tabular-nums focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="target-percent" className="block text-xs font-medium text-slate-700 sm:text-sm">
                Target % <span className="text-rose-600">*</span>
              </label>
              <input
                id="target-percent"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                required
                value={target}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || (Number(val) >= 0 && Number(val) <= 100)) {
                    setTarget(val);
                    if (error) setError(null);
                  }
                }}
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base text-slate-900 tabular-nums focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:min-h-[38px] sm:flex-initial"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:min-h-[38px] sm:flex-initial"
            >
              {editingCourse ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
