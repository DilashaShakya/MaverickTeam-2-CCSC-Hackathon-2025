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
      className={`border transition-all shadow-md hover:shadow-lg ${
        isEditable 
          ? "bg-white/80 backdrop-blur border-yellow-200 hover:bg-white/90" 
          : "bg-white/60 backdrop-blur border-gray-200 opacity-75"
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-medium text-slate-700">{course.code}</span>
            <Badge variant="outline" className={`${statusDisplay.color} border-2`}>
              {statusDisplay.icon}
              {statusDisplay.label}
            </Badge>
            {course.status === "planned" && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50 rounded-full bg-yellow-100 border border-yellow-300"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}
                >
                  <Info className="w-4 h-4" />
                </Button>
                {showTooltip && (
                  <div className="absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-md shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2 min-w-max">
                    <p className="text-sm">
                      {enrollmentCount === undefined 
                        ? "Loading enrollment data..."
                        : enrollmentCount === 0 
                        ? "No students are taking this course this semester"
                        : `${enrollmentCount} student${enrollmentCount === 1 ? '' : 's'} ${enrollmentCount === 1 ? 'is' : 'are'} taking this course this semester`
                      }
                    </p>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                  </div>
                )}
              </div>
            )}
            {!isEditable && <span className="text-slate-400">🔒</span>}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold text-yellow-600">{course.credits}</span>
              <span className="text-xs text-slate-500">credits</span>
            </div>
            {isEditable && onRemove && course.status === "planned" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="h-6 w-6 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>

        <p className="text-sm font-medium text-slate-700">{course.name}</p>
      </CardContent>
    </Card>
  );
}

function getStatusDisplay(status: string) {
  switch (status) {
    case "completed":
      return { color: "bg-green-100 text-green-700 border-green-300", icon: "✅", label: "Completed" };
    case "in-progress":
      return { color: "bg-blue-100 text-blue-700 border-blue-300", icon: "🔄", label: "In Progress" };
    case "planned":
      return { color: "bg-yellow-100 text-yellow-700 border-yellow-300", icon: "📅", label: "Planned" };
    default:
      return { color: "bg-gray-100 text-gray-700 border-gray-300", icon: "❓", label: "Unknown" };
  }
}
