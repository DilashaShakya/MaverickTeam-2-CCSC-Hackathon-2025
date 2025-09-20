// src/app/student/[id]/components/SemesterColumn.tsx
"use client";

import CourseCard, { Course } from "./CourseCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { studentDataService } from "../../../Data/studentDataService";

export default function SemesterColumn({
  title,
  selectedYear,
  semesterLabel,
  courses,
  isEditable,
  onAddCourse,
  onRemoveCourse,
  currentStudentId,
}: {
  title: string;                     // e.g., "Fall 2025"
  selectedYear: number;
  semesterLabel: "Fall" | "Spring";  // filter token
  courses: Course[];
  isEditable: boolean;
  onAddCourse: () => void;
  onRemoveCourse?: (courseId: string | number) => void;
  currentStudentId?: string;
}) {
  const filtered = courses.filter(
    (c) => c.year === selectedYear && c.semester.includes(semesterLabel)
  );
  const total = filtered.reduce((s, c) => s + c.credits, 0);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800">
        <span className="text-2xl">{semesterLabel === "Fall" ? "🍂" : "🌸"}</span>
        {title}
        {!isEditable && <span className="text-slate-400 ml-2">🔒</span>}
      </h3>

      <div className="space-y-3">
        {filtered.map((course) => {
          // Get enrollment count for planned courses
          let enrollmentCount: number | undefined = undefined;
          
          if (course.status === "planned") {
            if (course.courseId && course.semesterCode && currentStudentId) {
              enrollmentCount = studentDataService.getCourseEnrollmentCount(course.courseId, course.semesterCode, currentStudentId);
            } else {
              // If we don't have the required data, set to 0 as a fallback
              enrollmentCount = 0;
            }
          }

          // Debug logging
          if (course.status === "planned") {
            console.log(`Course: ${course.code}, Status: ${course.status}, CourseId: ${course.courseId}, SemesterCode: ${course.semesterCode}, CurrentStudentId: ${currentStudentId}, EnrollmentCount: ${enrollmentCount}`);
          }

          // Run test on first planned course
          if (course.status === "planned" && course.courseId === "C012" && course.semesterCode === "fa2025") {
            console.log("Running enrollment count test...");
            studentDataService.testEnrollmentCount();
          }

          // Force show info icon for testing
          if (course.status === "planned") {
            console.log(`Rendering CourseCard for ${course.code} with enrollmentCount: ${enrollmentCount}`);
          }

          // Test if service is initialized
          if (course.status === "planned" && course.code === "CS 266") {
            console.log("Testing service initialization...");
            console.log("Service data available:", !!studentDataService.getData());
            console.log("Planned data length:", studentDataService.getData()?.planned?.length || 0);
          }

          return (
            <CourseCard 
              key={course.id} 
              course={course} 
              isEditable={isEditable} 
              onRemove={onRemoveCourse}
              enrollmentCount={enrollmentCount}
            />
          );
        })}

        {isEditable && (
          <Card 
            className="bg-gradient-to-r from-yellow-100/50 to-pink-100/50 border-2 border-dashed border-yellow-300 hover:border-yellow-400 hover:bg-gradient-to-r hover:from-yellow-100/70 hover:to-pink-100/70 transition-all cursor-pointer shadow-md hover:shadow-lg"
            onClick={onAddCourse}
          >
            <CardContent className="p-4 flex items-center justify-center">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-800 flex items-center gap-2">
                <span>➕</span> Add Course
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-4 text-right text-sm text-slate-600 bg-white/50 rounded-lg p-2 border border-yellow-200">
        <span className="flex items-center justify-end gap-1">
          <span>📊</span> Total: <span className="font-medium text-yellow-600">{total}</span> credits
        </span>
      </div>
    </div>
  );
}
