import { AlertCircle, AlertTriangle, CheckCircle2, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { AttendanceTier, Course } from '../types/attendance';
import { calculateCourseStats, formatPercentage } from '../utils/attendance';

interface CourseCardProps {
  course: Course;
  onMarkPresent: (id: string) => void;
  onMarkAbsent: (id: string) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}

const TIER_STYLES: Record<
  AttendanceTier,
  {
    badgeBg: string;
    badgeText: string;
    barColor: string;
    percentText: string;
    helperText: string;
  }
> = {
  safe: {
    badgeBg: 'bg-emerald-50 border-emerald-200/80',
    badgeText: 'text-emerald-700',
    barColor: 'bg-emerald-600',
    percentText: 'text-emerald-700',
    helperText: 'text-slate-600',
  },
  borderline: {
    badgeBg: 'bg-amber-50 border-amber-200/80',
    badgeText: 'text-amber-700',
    barColor: 'bg-amber-500',
    percentText: 'text-amber-700',
    helperText: 'text-amber-800',
  },
  risk: {
    badgeBg: 'bg-rose-50 border-rose-200/80',
    badgeText: 'text-rose-700',
    barColor: 'bg-rose-600',
    percentText: 'text-rose-700',
    helperText: 'text-rose-700',
  },
  empty: {
    badgeBg: 'bg-slate-100 border-slate-200',
    badgeText: 'text-slate-600',
    barColor: 'bg-slate-300',
    percentText: 'text-slate-500',
    helperText: 'text-slate-500',
  },
};

function TierIcon({ tier }: { tier: AttendanceTier }) {
  if (tier === 'safe') {
    return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (tier === 'borderline') {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (tier === 'risk') {
    return <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  return <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

/**
 * Individual course attendance card displaying progress, smart projections,
 * one-click Present/Absent logging, and Edit/Delete actions with >=44px mobile touch targets.
 */
export function CourseCard({
  course,
  onMarkPresent,
  onMarkAbsent,
  onEdit,
  onDelete,
}: CourseCardProps) {
  const stats = calculateCourseStats(course);
  const styles = TIER_STYLES[stats.tier];
  const progressWidth = course.total > 0 ? Math.min(100, Math.max(0, stats.percentage)) : 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs transition-shadow duration-150 hover:shadow-sm sm:p-5">
      <div>
        {/* Card Header: Subject Name, optional Course Code, and Edit/Delete controls */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 sm:truncate"
              title={course.name}
            >
              {course.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {course.code && (
                <>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                    {course.code}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="text-xs text-slate-500">Target: {course.target}%</span>
            </div>
          </div>

          <div className="-mt-1 -mr-1.5 flex shrink-0 items-center gap-0.5 sm:mt-0 sm:mr-0 sm:gap-1">
            <button
              type="button"
              onClick={() => onEdit(course)}
              aria-label={`Edit ${course.name}`}
              title="Edit course"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:h-9 sm:w-9"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(course)}
              aria-label={`Delete ${course.name}`}
              title="Delete course"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:h-9 sm:w-9"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Attendance Metric Row */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 sm:mt-5">
          <div className="flex items-baseline gap-2.5">
            <span className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${styles.percentText}`}>
              {course.total > 0 ? formatPercentage(stats.percentage) : '0%'}
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {course.attended} / {course.total} classes
            </span>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${styles.badgeBg} ${styles.badgeText}`}
          >
            <TierIcon tier={stats.tier} />
            {stats.statusLabel}
          </span>
        </div>

        {/* Color-Coded Progress Bar with Target Threshold Tick */}
        <div className="relative mt-3">
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={Math.round(progressWidth)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${course.name} attendance progress`}
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${styles.barColor}`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>
          {course.target > 0 && course.target < 100 && (
            <div
              className="pointer-events-none absolute -top-0.5 h-3 w-0.5 bg-slate-400/70"
              style={{ left: `${course.target}%` }}
              title={`Target: ${course.target}%`}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Smart Status Helper Message */}
        <p className={`mt-2.5 text-xs leading-relaxed font-medium ${styles.helperText}`}>
          {stats.helperMessage}
        </p>
      </div>

      {/* One-Click Daily Logging Controls (44px min height on mobile for easy thumb taps) */}
      <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-3.5">
        <button
          type="button"
          onClick={() => onMarkPresent(course.id)}
          className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold whitespace-nowrap text-emerald-700 transition-colors hover:bg-emerald-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:min-h-[38px]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Present
        </button>
        <button
          type="button"
          onClick={() => onMarkAbsent(course.id)}
          className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold whitespace-nowrap text-rose-700 transition-colors hover:bg-rose-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:min-h-[38px]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Absent
        </button>
      </div>
    </article>
  );
}
