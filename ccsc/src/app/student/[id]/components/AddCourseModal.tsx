"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Course } from "./CourseCard";

interface AvailableCourse {
  crsId: string;
  code: string;
  name: string;
  credits: number;
  minHours: number;
  maxHours: number;
}

interface AddCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddCourse: (course: Omit<Course, 'id'>) => void;
  year: number; // academic year
  semester: "Fall" | "Spring";
  calendarYear: number; // actual calendar year for this semester
  availableCourses: AvailableCourse[];
  existingCourses?: Course[];
}

export default function AddCourseModal({
  open,
  onOpenChange,
  onAddCourse,
  year,
  semester,
  calendarYear,
  availableCourses,
  existingCourses = []
}: AddCourseModalProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [error, setError] = useState<string>("");

  const selectedCourse = availableCourses.find(course => course.crsId === selectedCourseId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCourseId) {
      setError("Please select a course");
      return;
    }

    if (!selectedCourse) {
      setError("Selected course not found");
      return;
    }

    const newCourse: Omit<Course, 'id'> = {
      code: selectedCourse.code,
      name: selectedCourse.name,
      credits: selectedCourse.credits,
      semester: `${semester} ${calendarYear}`,
      year: calendarYear,
      status: "planned"
    };

    onAddCourse(newCourse);
    
    // Reset form
    setSelectedCourseId("");
    setError("");
    
    onOpenChange(false);
  };

  const handleCourseChange = (courseId: string) => {
    setSelectedCourseId(courseId);
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glassmorphism glassmorphism-hover border-0 max-w-2xl fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <style jsx global>{`
          /* Override all possible blue hover states */
          .glassmorphism select option:checked,
          .glassmorphism select option:hover,
          .glassmorphism select option:focus,
          .glassmorphism select option:active,
          .glassmorphism select option:selected {
            background-color: #f59e0b !important;
            color: #000000 !important;
          }
          
          /* Target the specific select in this modal */
          [data-radix-dialog-content] select option:checked,
          [data-radix-dialog-content] select option:hover,
          [data-radix-dialog-content] select option:focus,
          [data-radix-dialog-content] select option:active,
          [data-radix-dialog-content] select option:selected {
            background-color: #f59e0b !important;
            color: #000000 !important;
          }
          
          /* Override any Tailwind or global styles */
          select option:checked,
          select option:hover,
          select option:focus,
          select option:active,
          select option:selected {
            background-color: #f59e0b !important;
            color: #000000 !important;
          }
          
          /* Remove any blue highlights */
          select option:checked:hover,
          select option:selected:hover {
            background-color: #f59e0b !important;
            color: #000000 !important;
          }
          
          select:focus {
            outline: none !important;
            border-color: #f59e0b !important;
            box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2) !important;
          }
          
          select:focus-visible {
            outline: none !important;
            border-color: #f59e0b !important;
            box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2) !important;
          }
          
          select:active {
            border-color: #f59e0b !important;
            box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2) !important;
          }
          
          select:hover {
            border-color: #f59e0b !important;
          }
        `}</style>
        <DialogHeader className="pb-6">
          <DialogTitle className="text-2xl font-bold text-black">
            Add New Course
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-lg">
            Add a new course for {semester} {calendarYear}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {availableCourses.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">🚫</div>
              <p className="text-slate-600 font-medium">No courses available</p>
              <p className="text-sm text-slate-500 mt-1">
                No courses are being offered for {semester} {2022 + year}
              </p>
            </div>
          ) : (
            <>
                <div className="space-y-2">
                  <Label htmlFor="course" className="text-gray-700 flex items-center gap-1">
                    <span>📚</span> Select Course
                  </Label>
                  <select
                    id="course"
                    value={selectedCourseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-100 focus:border-yellow-400 bg-white font-medium transition-all appearance-none"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23f59e0b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                      paddingRight: '2.5rem'
                    }}
                    required
                  >
                  <option value="">Choose a course...</option>
                  {availableCourses
                    .filter(course => !existingCourses.some(existing => 
                      existing.code === course.code && 
                      existing.semester === `${semester} ${2022 + year}`
                    ))
                    .map((course) => {
                      const creditDisplay = course.minHours === course.maxHours 
                        ? `${course.credits} credits`
                        : `${course.minHours}-${course.maxHours} credits`;
                      return (
                        <option key={course.crsId} value={course.crsId}>
                          {course.code} - {course.name} ({creditDisplay})
                        </option>
                      );
                    })}
                </select>
              </div>

                {selectedCourse && (
                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6">
                    <h4 className="font-bold text-black mb-4 text-lg">Selected Course Details:</h4>
                    <div className="space-y-3 text-sm">
                      <p className="flex items-center gap-2"><span className="font-semibold text-yellow-600">Code:</span> <span className="font-mono bg-white px-2 py-1 rounded-lg">{selectedCourse.code}</span></p>
                      <p className="flex items-start gap-2"><span className="font-semibold text-yellow-600">Name:</span> <span className="font-medium">{selectedCourse.name}</span></p>
                      <p className="flex items-center gap-2"><span className="font-semibold text-yellow-600">Credits:</span> <span className="font-bold text-yellow-600 bg-white px-2 py-1 rounded-lg">{
                        selectedCourse.minHours === selectedCourse.maxHours 
                          ? `${selectedCourse.credits} credits`
                          : `${selectedCourse.minHours}-${selectedCourse.maxHours} credits (default: ${selectedCourse.credits})`
                      }</span></p>
                    </div>
                  </div>
                )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-600 text-sm flex items-center gap-1">
                    <span>⚠️</span> {error}
                  </p>
                </div>
              )}
            </>
          )}

            <DialogFooter>
              <div className="gap-4 pt-6 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="border-2 border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl px-6 py-2 font-semibold"
                >
                  Cancel
                </Button>
                {availableCourses.length > 0 && (
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-black hover:from-yellow-600 hover:to-yellow-700 shadow-lg rounded-xl px-6 py-2 font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <span>➕</span> Add Course
                    </span>
                  </Button>
                )}
              </div>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
