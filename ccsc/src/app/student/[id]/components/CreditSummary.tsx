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
    <div className="mt-6 pt-6 border-t border-yellow-200">
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="bg-gradient-to-r from-pink-100/50 to-purple-100/50 rounded-lg p-4 border border-pink-200">
          <p className="text-sm text-slate-600 flex items-center justify-center gap-1">
            <span>🌸</span> Spring Credits
          </p>
          <p className="text-lg font-semibold text-pink-600">{spring}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-100/50 to-red-100/50 rounded-lg p-4 border border-orange-200">
          <p className="text-sm text-slate-600 flex items-center justify-center gap-1">
            <span>🍂</span> Fall Credits
          </p>
          <p className="text-lg font-semibold text-orange-600">{fall}</p>
        </div>
      </div>
    </div>
  );
}
