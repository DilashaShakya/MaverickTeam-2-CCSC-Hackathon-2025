// src/app/student/[id]/components/SemesterColumn.tsx
"use client";

import CourseCard, { Course } from "./CourseCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export default function SemesterColumn({
  title,
  selectedYear,
  semesterLabel,
  courses,
  isEditable,
  onAddCourse,
}: {
  title: string;                     // e.g., "Fall 2025"
  selectedYear: number;
  semesterLabel: "Fall" | "Spring";  // filter token
  courses: Course[];
  isEditable: boolean;
  onAddCourse: () => void;
}) {
  const filtered = courses.filter(
    (c) => c.year === selectedYear && c.semester.includes(semesterLabel)
  );
  const total = filtered.reduce((s, c) => s + c.credits, 0);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <div className={`w-3 h-3 ${semesterLabel === "Fall" ? "bg-accent" : "bg-primary"} rounded-full`} />
        {title}
        {!isEditable && <Lock className="w-4 h-4 text-muted-foreground ml-2" />}
      </h3>

      <div className="space-y-3">
        {filtered.map((course) => (
          <CourseCard key={course.id} course={course} isEditable={isEditable} />
        ))}

        {isEditable && (
          <Card 
            className="bg-secondary/30 border-dashed border-border hover:bg-secondary/50 transition-colors cursor-pointer"
            onClick={onAddCourse}
          >
            <CardContent className="p-4 flex items-center justify-center">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                + Add Course
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-4 text-right text-sm text-muted-foreground">
        Total: <span className="font-medium">{total}</span> credits
      </div>
    </div>
  );
}
