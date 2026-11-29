import type { DashboardSummary } from '../types/attendance';
import { formatPercentage } from '../utils/attendance';

interface SummaryMetricsProps {
  summary: DashboardSummary;
}

/**
 * Top summary bar displaying the 3 core dashboard KPIs:
 * Overall Attendance %, Total Subjects, and Subjects At Risk.
 * Uses a compact 2-row layout on mobile so courses remain above the fold.
 */
export function SummaryMetrics({ summary }: SummaryMetricsProps) {
  const {
    overallPercentage,
    totalAttended,
    totalClasses,
    totalSubjects,
    safeCount,
    atRiskCount,
  } = summary;

  const overallColor =
    totalClasses === 0
      ? 'text-slate-900'
      : overallPercentage >= 75
        ? 'text-emerald-700'
        : overallPercentage >= 70
          ? 'text-amber-700'
          : 'text-rose-700';

  return (
    <section aria-label="Attendance summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {/* Metric 1: Overall Attendance % (full width on mobile, 1/3 on sm+) */}
      <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:col-span-1 sm:block sm:p-5">
        <div>
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Overall Attendance</p>
          <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums sm:hidden">
            {totalAttended} / {totalClasses} classes
          </p>
        </div>
        <div className="sm:mt-2 sm:flex sm:items-baseline sm:justify-between sm:gap-2">
          <p className={`font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${overallColor}`}>
            {totalClasses > 0 ? formatPercentage(overallPercentage) : '0%'}
          </p>
          <span className="hidden font-mono text-xs text-slate-500 tabular-nums sm:inline">
            {totalAttended} / {totalClasses} classes
          </span>
        </div>
      </div>

      {/* Metric 2: Total Subjects */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">Total Subjects</p>
        <div className="mt-1.5 flex flex-col gap-0.5 sm:mt-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
          <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
            {totalSubjects}
          </p>
          <span className="text-[11px] text-slate-500 tabular-nums sm:text-xs">
            {safeCount} safe · {atRiskCount} risk
          </span>
        </div>
      </div>

      {/* Metric 3: Subjects At Risk */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">Subjects At Risk</p>
        <div className="mt-1.5 flex flex-col gap-0.5 sm:mt-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
          <p
            className={`font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${
              atRiskCount > 0 ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {atRiskCount}
          </p>
          <span className="text-[11px] text-slate-500 sm:text-xs">
            {atRiskCount === 0 ? 'All on track' : 'Below target %'}
          </span>
        </div>
      </div>
    </section>
  );
}
