# Course Attendance Tracker

A responsive Student Course Attendance Tracker web app with full CRUD functionality and `localStorage` persistence, built with Google AI Studio for my **Portfolio Building** course.

## Features

- **Full CRUD Operations:** Add new courses, view attendance metrics, edit course details or class counts, and delete courses with confirmation modals.
- **Quick Daily Logging:** Update attendance with one-click **Present** and **Absent** actions on course cards.
- **Live Analytics & Projections:** View overall attendance, total subjects, subjects at risk, and class standing calculations relative to target attendance percentages.
- **Search & Filtering:** Filter courses by search query (subject name or course code) and status (`All`, `Safe`, `At Risk`).
- **Persistent Storage:** Automatically saves course data to browser `localStorage` across page refreshes, with an option to reset demo data.
- **Responsive UI:** Adapts cleanly across desktop and mobile viewports.

## Project Structure

```text
course-attendance-tracker/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── ConfirmModal.tsx
    │   ├── CourseCard.tsx
    │   ├── CourseModal.tsx
    │   └── SummaryMetrics.tsx
    ├── types/
    │   └── attendance.ts
    └── utils/
        └── attendance.ts
```

## Getting Started

1. Install dependencies:
   npm install
2. Start the development server:
   npm run dev

## Course Context

Developed as a portfolio project using **Google AI Studio** to demonstrate practical CRUD state management, UI responsiveness, and client-side persistence.
