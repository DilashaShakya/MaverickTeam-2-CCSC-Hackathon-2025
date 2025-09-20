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
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-black flex items-center gap-3">
          <div className={`p-2 rounded-lg ${semesterLabel === "Fall" ? "bg-black" : "bg-yellow-100"}`}>
            {semesterLabel === "Fall" ? (
              <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </div>
          {title}
        </h3>
        {!isEditable && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Lock className="w-4 h-4" />
            <span>Read Only</span>
          </div>
        )}
      </div>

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
            className="border-2 border-dashed border-gray-300 hover:border-yellow-400 hover:bg-yellow-50/50 transition-all cursor-pointer"
            onClick={onAddCourse}
          >
            <CardContent className="p-6 flex items-center justify-center">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-black flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Course
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-6 p-4 glassmorphism glassmorphism-hover">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">Total Credits</span>
          <span className="text-lg font-semibold text-black">{total}</span>
        </div>
      </div>
    </div>
  );
}
