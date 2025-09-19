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
    <div className="mt-6 pt-6 border-t border-border">
      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-sm text-muted-foreground">Fall Credits</p>
          <p className="text-lg font-semibold">{fall}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Spring Credits</p>
          <p className="text-lg font-semibold">{spring}</p>
        </div>
      </div>
    </div>
  );
}
