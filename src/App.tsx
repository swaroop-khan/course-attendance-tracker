import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Plus, RotateCcw, Search, X } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { CourseCard } from './components/CourseCard';
import { CourseModal } from './components/CourseModal';
import { SummaryMetrics } from './components/SummaryMetrics';
import type { Course, CourseFormData, FilterTab } from './types/attendance';
import {
  calculateCourseStats,
  calculateDashboardSummary,
  createCourseId,
  DEMO_COURSES,
  loadCourses,
  saveCourses,
} from './utils/attendance';

/**
 * Student Course Attendance Tracker
 * Single-page dashboard with localStorage persistence, live projections, and daily logging.
 */
export default function App() {
  const [courses, setCourses] = useState<Course[]>(() => loadCourses());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  // Add / Edit modal state
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Confirmation modal state for Delete and Reset Demo Data
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Persist every course change to localStorage
  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  const summary = useMemo(() => calculateDashboardSummary(courses), [courses]);

  // Filter courses by search query (name or code) and active status tab
  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      if (query) {
        const matchesName = course.name.toLowerCase().includes(query);
        const matchesCode = course.code.toLowerCase().includes(query);
        if (!matchesName && !matchesCode) {
          return false;
        }
      }

      if (activeFilter === 'all') {
        return true;
      }

      if (course.total === 0) {
        return false;
      }

      const stats = calculateCourseStats(course);
      if (activeFilter === 'safe') {
        return !stats.isBelowTarget;
      }
      return stats.isBelowTarget;
    });
  }, [courses, searchQuery, activeFilter]);

  const handleOpenAddModal = () => {
    setEditingCourse(null);
    setIsCourseModalOpen(true);
  };

  const handleOpenEditModal = (course: Course) => {
    setEditingCourse(course);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = (formData: CourseFormData) => {
    if (editingCourse) {
      setCourses((prev) =>
        prev.map((course) =>
          course.id === editingCourse.id
            ? {
                ...course,
                ...formData,
                updatedAt: Date.now(),
              }
            : course
        )
      );
    } else {
      const newCourse: Course = {
        id: createCourseId(),
        ...formData,
        updatedAt: Date.now(),
      };
      setCourses((prev) => [newCourse, ...prev]);
    }
    setIsCourseModalOpen(false);
    setEditingCourse(null);
  };

  const handleMarkPresent = (courseId: string) => {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === courseId
          ? {
              ...course,
              attended: course.attended + 1,
              total: course.total + 1,
              updatedAt: Date.now(),
            }
          : course
      )
    );
  };

  const handleMarkAbsent = (courseId: string) => {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === courseId
          ? {
              ...course,
              total: course.total + 1,
              updatedAt: Date.now(),
            }
          : course
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!courseToDelete) return;
    setCourses((prev) => prev.filter((course) => course.id !== courseToDelete.id));
    setCourseToDelete(null);
  };

  const restoreDemoCourses = () => {
    const freshDemo = DEMO_COURSES.map((course) => ({ ...course, updatedAt: Date.now() }));
    setCourses(freshDemo);
    setSearchQuery('');
    setActiveFilter('all');
    setIsResetConfirmOpen(false);
  };

  const handleResetDemoClick = () => {
    if (courses.length === 0) {
      restoreDemoCourses();
    } else {
      setIsResetConfirmOpen(true);
    }
  };

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: courses.length },
    { id: 'safe', label: 'Safe', count: summary.safeCount },
    { id: 'risk', label: 'At Risk', count: summary.atRiskCount },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <BookOpen className="h-5 w-5 shrink-0 text-slate-900" aria-hidden="true" />
            <span className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Attendance Tracker
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleResetDemoClick}
              aria-label="Reset Demo Data"
              title="Reset Demo Data"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:min-h-[38px] sm:min-w-0 sm:px-3.5 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:min-h-[38px] sm:px-4"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Course</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Viewport */}
      <main className="mx-auto max-w-6xl px-4 py-5 pb-10 sm:px-6 sm:py-7 lg:px-8">
        {/* Top Summary Metrics */}
        <SummaryMetrics summary={summary} />

        {/* Search & Filter Toolbar */}
        <section
          aria-label="Course filters"
          className="mt-5 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject or code..."
              aria-label="Search courses by subject name or code"
              className="block min-h-[44px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none sm:min-h-[38px] sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter courses by attendance status"
            className="grid w-full grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1 sm:inline-flex sm:w-auto"
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[40px] cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors sm:min-h-0 sm:px-3 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Course Cards Grid or Empty States */}
        {courses.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:mt-8 sm:px-6 sm:py-14">
            <BookOpen className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">No courses tracked yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Add your first course to start tracking daily attendance, or restore the sample Computer Science schedule.
            </p>
            <div className="mt-5 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-slate-800 sm:min-h-[38px]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Course
              </button>
              <button
                type="button"
                onClick={restoreDemoCourses}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 sm:min-h-[38px]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Demo Data
              </button>
            </div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-10 text-center sm:mt-8 sm:px-6 sm:py-12">
            <p className="text-sm font-medium text-slate-900">No matching courses found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search query or switching the status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:min-h-[36px] sm:px-3.5 sm:py-1.5"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <section
            aria-label="Course attendance cards"
            className="mt-5 grid grid-cols-1 gap-3.5 sm:mt-6 sm:gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onMarkPresent={handleMarkPresent}
                onMarkAbsent={handleMarkAbsent}
                onEdit={handleOpenEditModal}
                onDelete={setCourseToDelete}
              />
            ))}
          </section>
        )}
      </main>

      {/* Add / Edit Course Modal */}
      <CourseModal
        isOpen={isCourseModalOpen}
        editingCourse={editingCourse}
        onClose={() => {
          setIsCourseModalOpen(false);
          setEditingCourse(null);
        }}
        onSave={handleSaveCourse}
      />

      {/* Delete Course Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="Delete Course"
        message={
          courseToDelete
            ? `Are you sure you want to remove "${courseToDelete.name}"? All attendance records for this course will be deleted.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />

      {/* Reset Demo Data Confirmation Modal */}
      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset Demo Data"
        message="This will replace your current course list with the 4 sample Computer Science courses. Do you want to continue?"
        confirmLabel="Reset Data"
        variant="primary"
        onConfirm={restoreDemoCourses}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
}
