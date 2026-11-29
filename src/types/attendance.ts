/**
 * Core data model for a tracked student course.
 */
export interface Course {
  id: string;
  name: string;
  code: string;
  attended: number;
  total: number;
  target: number;
  updatedAt: number;
}

/**
 * Form payload used when creating or editing a course.
 */
export interface CourseFormData {
  name: string;
  code: string;
  attended: number;
  total: number;
  target: number;
}

/**
 * Filter tab options on the dashboard.
 */
export type FilterTab = 'all' | 'safe' | 'risk';

/**
 * Visual & semantic health tier for a course based on its target %.
 * - safe: Attendance >= Target % (Emerald)
 * - borderline: Within 5% below Target % (Amber)
 * - risk: More than 5% below Target % (Rose)
 * - empty: 0 classes held so far (Neutral)
 */
export type AttendanceTier = 'safe' | 'borderline' | 'risk' | 'empty';

/**
 * Derived analytics and smart guidance message for a single course.
 */
export interface CourseStats {
  percentage: number;
  tier: AttendanceTier;
  isBelowTarget: boolean;
  canMissCount: number;
  mustAttendCount: number;
  statusLabel: string;
  helperMessage: string;
}

/**
 * Aggregate metrics displayed in the top summary bar.
 */
export interface DashboardSummary {
  overallPercentage: number;
  totalAttended: number;
  totalClasses: number;
  totalSubjects: number;
  safeCount: number;
  atRiskCount: number;
}
