// src/app/student/[id]/components/CreditSummary.tsx
"use client";

import type { Course } from "./CourseCard";

export default function CreditSummary({
  selectedYear,
  courses,
}: {
  selectedYear: number;
  courses: Course[];
}) {
  const fall = courses
    .filter((c) => c.year === selectedYear && c.semester.includes("Fall"))
    .reduce((sum, c) => sum + c.credits, 0);

  const spring = courses
    .filter((c) => c.year === selectedYear && c.semester.includes("Spring"))
    .reduce((sum, c) => sum + c.credits, 0);

  return (
    <div className="mt-8 pt-6 border-t border-gray-200">
      <div className="grid grid-cols-2 gap-6">
        <div className="glassmorphism glassmorphism-hover p-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">Spring Credits</p>
          </div>
          <p className="text-2xl font-bold text-black text-center">{spring}</p>
        </div>
        <div className="glassmorphism glassmorphism-hover p-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="p-2 bg-black rounded-lg">
              <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">Fall Credits</p>
          </div>
          <p className="text-2xl font-bold text-black text-center">{fall}</p>
        </div>
      </div>
    </div>
  );
}
