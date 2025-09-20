// src/app/student/[id]/components/CourseCard.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle2, Clock, Lock, X, Info } from "lucide-react";
import { useState } from "react";

export type Course = {
  id: number | string;
  code: string;
  name: string;
  credits: number;
  semester: string; // "Fall 2024"
  year: number;     // 1..4
  status: "completed" | "in-progress" | "planned" | string;
  courseId?: string; // For enrollment count lookup
  semesterCode?: string; // For enrollment count lookup (e.g., "fa2024")
};

export default function CourseCard({
  course,
  isEditable,
  onRemove,
  enrollmentCount,
}: {
  course: Course;
  isEditable: boolean;
  onRemove?: (courseId: string | number) => void;
  enrollmentCount?: number;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const statusDisplay = getStatusDisplay(course.status);

  // Debug logging
  if (course.status === "planned") {
    console.log(`CourseCard received - Course: ${course.code}, enrollmentCount: ${enrollmentCount}, isEditable: ${isEditable}`);
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (onRemove) {
      onRemove(course.id);
    }
  };

  return (
    <Card
      className={`glassmorphism glassmorphism-hover ${
        isEditable 
          ? "" 
          : "opacity-75"
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-medium text-black">{course.code}</span>
            <Badge variant="outline" className={`${statusDisplay.color} border-2`}>
              {statusDisplay.icon}
              {statusDisplay.label}
            </Badge>
            {course.status === "planned" && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-yellow-500 hover:text-yellow-600 hover:bg-yellow-100 rounded-full"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}
                >
                  <Info className="w-4 h-4" />
                </Button>
                {showTooltip && (
                  <div className="absolute z-50 px-3 py-2 text-sm text-yellow-400 bg-black rounded-md shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2 min-w-max">
                    <p className="text-sm">
                      {enrollmentCount === undefined 
                        ? "Loading enrollment data..."
                        : enrollmentCount === 0 
                        ? "No other students are planning taking this course this semester"
                        : `${enrollmentCount} student${enrollmentCount === 1 ? '' : 's'} ${enrollmentCount === 1 ? 'is' : 'are'} planning on taking this course this semester`
                      }
                    </p>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black"></div>
                  </div>
                )}
              </div>
            )}
            {!isEditable && <Lock className="w-4 h-4 text-gray-400" />}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="text-lg font-semibold text-black">{course.credits}</span>
              <span className="text-xs text-gray-500">credits</span>
            </div>
            {isEditable && onRemove && course.status === "planned" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-full"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>

        <p className="text-sm font-medium text-gray-700">{course.name}</p>
      </CardContent>
    </Card>
  );
}

function getStatusDisplay(status: string) {
  switch (status) {
    case "completed":
      return { 
        color: "bg-black text-white border-black", 
        icon: (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        ), 
        label: "Completed" 
      };
    case "in-progress":
      return { 
        color: "bg-yellow-50 text-yellow-700 border-yellow-200", 
        icon: (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ), 
        label: "In Progress" 
      };
    case "planned":
      return { 
        color: "bg-yellow-300 text-black border-yellow-400", 
        icon: (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        ), 
        label: "Planned" 
      };
    default:
      return { 
        color: "bg-gray-50 text-gray-700 border-gray-200", 
        icon: (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ), 
        label: "Unknown" 
      };
  }
}
