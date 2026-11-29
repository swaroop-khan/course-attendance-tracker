import type {
  AttendanceTier,
  Course,
  CourseStats,
  DashboardSummary,
} from '../types/attendance';

export const STORAGE_KEY = 'student_attendance_courses_v1';

/**
 * Pre-populated Computer Science courses loaded on first visit or demo reset:
 * - 2 Safe (>= 75% target)
 * - 1 Borderline (within 5% below target: 72.0% vs 75%)
 * - 1 At Risk (> 5% below target: 62.5% vs 75%)
 */
export const DEMO_COURSES: Course[] = [
  {
    id: 'cs201-dsa',
    name: 'Data Structures & Algorithms',
    code: 'CS201',
    attended: 24,
    total: 26,
    target: 75,
    updatedAt: 1732830000000,
  },
  {
    id: 'cs301-os',
    name: 'Operating Systems',
    code: 'CS301',
    attended: 18,
    total: 22,
    target: 75,
    updatedAt: 1732820000000,
  },
  {
    id: 'cs304-dbms',
    name: 'Database Management Systems',
    code: 'CS304',
    attended: 18,
    total: 25,
    target: 75,
    updatedAt: 1732810000000,
  },
  {
    id: 'cs402-cn',
    name: 'Computer Networks',
    code: 'CS402',
    attended: 15,
    total: 24,
    target: 75,
    updatedAt: 1732800000000,
  },
];

/**
 * Generates a unique client-side ID for newly added courses.
 */
export function createCourseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Reads courses from localStorage. Seeds with DEMO_COURSES if no record exists yet.
 */
export function loadCourses(): Course[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = DEMO_COURSES.map((course) => ({ ...course }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    // Sanitize each stored record to ensure schema integrity
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => {
        const total = Math.max(0, Math.floor(Number(item.total) || 0));
        const attended = Math.min(total, Math.max(0, Math.floor(Number(item.attended) || 0)));
        const target = Math.min(100, Math.max(1, Math.floor(Number(item.target) || 75)));
        return {
          id: typeof item.id === 'string' && item.id ? item.id : createCourseId(),
          name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'Untitled Course',
          code: typeof item.code === 'string' ? item.code.trim() : '',
          attended,
          total,
          target,
          updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
        };
      });
  } catch {
    return DEMO_COURSES.map((course) => ({ ...course }));
  }
}

/**
 * Persists the full course list to localStorage.
 */
export function saveCourses(courses: Course[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Calculates live attendance percentage, semantic tier, and exact consecutive
 * miss/attend projections using integer cross-multiplication to avoid float drift.
 */
export function calculateCourseStats(course: Course): CourseStats {
  const { attended, total, target } = course;

  if (total === 0) {
    return {
      percentage: 0,
      tier: 'empty',
      isBelowTarget: false,
      canMissCount: 0,
      mustAttendCount: 0,
      statusLabel: 'No classes',
      helperMessage: 'Log your first class to calculate attendance standing.',
    };
  }

  const percentage = (attended / total) * 100;
  // Exact cross-multiplication: (attended / total) >= (target / 100)
  const isSafe = attended * 100 >= target * total;
  const isBelowTarget = !isSafe;

  let tier: AttendanceTier;
  let statusLabel: string;

  if (isSafe) {
    tier = 'safe';
    statusLabel = 'Safe';
  } else if (percentage >= target - 5) {
    tier = 'borderline';
    statusLabel = 'Borderline';
  } else {
    tier = 'risk';
    statusLabel = 'At Risk';
  }

  if (isSafe) {
    // Find max consecutive absences x such that attended * 100 >= target * (total + x)
    const canMissCount = Math.max(0, Math.floor((attended * 100) / target - total));
    const helperMessage =
      canMissCount === 0
        ? 'Right at threshold — attend the next class to stay safe.'
        : canMissCount === 1
          ? 'Can miss 1 class safely.'
          : `Can miss ${canMissCount} classes safely.`;

    return {
      percentage,
      tier,
      isBelowTarget: false,
      canMissCount,
      mustAttendCount: 0,
      statusLabel,
      helperMessage,
    };
  }

  // Below target: find min consecutive classes x such that (attended + x) * 100 >= target * (total + x)
  if (target >= 100) {
    return {
      percentage,
      tier,
      isBelowTarget: true,
      canMissCount: 0,
      mustAttendCount: Infinity,
      statusLabel,
      helperMessage: '100% target cannot be recovered after missed classes.',
    };
  }

  const mustAttendCount = Math.max(
    1,
    Math.ceil((target * total - 100 * attended) / (100 - target))
  );
  const helperMessage =
    mustAttendCount === 1
      ? `Attend next 1 class to reach ${target}%.`
      : `Attend next ${mustAttendCount} classes to reach ${target}%.`;

  return {
    percentage,
    tier,
    isBelowTarget: true,
    canMissCount: 0,
    mustAttendCount,
    statusLabel,
    helperMessage,
  };
}

/**
 * Computes top-level summary bar metrics across all tracked courses.
 */
export function calculateDashboardSummary(courses: Course[]): DashboardSummary {
  let totalAttended = 0;
  let totalClasses = 0;
  let safeCount = 0;
  let atRiskCount = 0;

  for (const course of courses) {
    totalAttended += course.attended;
    totalClasses += course.total;

    if (course.total > 0) {
      const stats = calculateCourseStats(course);
      if (stats.isBelowTarget) {
        atRiskCount += 1;
      } else {
        safeCount += 1;
      }
    }
  }

  const overallPercentage = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 0;

  return {
    overallPercentage,
    totalAttended,
    totalClasses,
    totalSubjects: courses.length,
    safeCount,
    atRiskCount,
  };
}

/**
 * Formats a percentage cleanly to one decimal place (or integer when exact .0).
 */
export function formatPercentage(value: number): string {
  const fixed = value.toFixed(1);
  return fixed.endsWith('.0') ? `${fixed.slice(0, -2)}%` : `${fixed}%`;
}
