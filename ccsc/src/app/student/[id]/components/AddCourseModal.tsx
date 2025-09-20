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
  year: number;
  semester: "Fall" | "Spring";
  availableCourses: AvailableCourse[];
  existingCourses?: Course[];
}

export default function AddCourseModal({
  open,
  onOpenChange,
  onAddCourse,
  year,
  semester,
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
      semester: `${semester} ${2022 + year}`,
      year: year,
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
      <DialogContent className="glassmorphism glassmorphism-hover border-0 max-w-2xl">
        <DialogHeader className="pb-6">
          <DialogTitle className="flex items-center gap-3 text-2xl font-bold text-slate-800">
            <div className="p-2 bg-blue-100 rounded-xl">
              <span className="text-2xl">📚</span>
            </div>
            Add New Course
          </DialogTitle>
          <DialogDescription className="text-slate-600 text-lg">
            Add a new course for {semester} {2022 + year}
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
                <Label htmlFor="course" className="text-slate-700 flex items-center gap-1">
                  <span>📚</span> Select Course
                </Label>
                <select
                  id="course"
                  value={selectedCourseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-white font-medium transition-all"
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
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
                  <h4 className="font-bold text-slate-800 mb-4 text-lg">Selected Course Details:</h4>
                  <div className="space-y-3 text-sm">
                    <p className="flex items-center gap-2"><span className="font-semibold text-blue-600">Code:</span> <span className="font-mono bg-white px-2 py-1 rounded-lg">{selectedCourse.code}</span></p>
                    <p className="flex items-start gap-2"><span className="font-semibold text-blue-600">Name:</span> <span className="font-medium">{selectedCourse.name}</span></p>
                    <p className="flex items-center gap-2"><span className="font-semibold text-blue-600">Credits:</span> <span className="font-bold text-blue-600 bg-white px-2 py-1 rounded-lg">{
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
              className="border-2 border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl px-6 py-2 font-semibold"
            >
              Cancel
            </Button>
            {availableCourses.length > 0 && (
              <Button 
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-lg rounded-xl px-6 py-2 font-semibold"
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
