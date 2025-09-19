// src/app/student/[id]/components/CourseCard.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle2, Clock, Lock } from "lucide-react";

export type Course = {
  id: number | string;
  code: string;
  name: string;
  credits: number;
  semester: string; // "Fall 2024"
  year: number;     // 1..4
  status: "completed" | "in-progress" | "planned" | string;
};

export default function CourseCard({
  course,
  isEditable,
}: {
  course: Course;
  isEditable: boolean;
}) {
  const statusDisplay = getStatusDisplay(course.status);

  return (
    <Card
      className={`border-border transition-all ${
        isEditable ? "bg-secondary/50 hover:bg-secondary/70 cursor-pointer" : "bg-secondary/30 opacity-75"
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-medium">{course.code}</span>
            <Badge variant="outline" className={statusDisplay.color}>
              {statusDisplay.icon}
              {statusDisplay.label}
            </Badge>
            {!isEditable && <Lock className="w-3 h-3 text-muted-foreground" />}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold text-primary">{course.credits}</span>
            <span className="text-xs text-muted-foreground">credits</span>
          </div>
        </div>

        <p className="text-sm font-medium">{course.name}</p>
      </CardContent>
    </Card>
  );
}

function getStatusDisplay(status: string) {
  switch (status) {
    case "completed":
      return { color: "bg-primary/10 text-primary border-primary/20", icon: <CheckCircle2 className="w-3 h-3" />, label: "Completed" };
    case "in-progress":
      return { color: "bg-accent/10 text-accent-foreground border-accent/20", icon: <Clock className="w-3 h-3" />, label: "In Progress" };
    case "planned":
      return { color: "bg-gray-500/10 text-gray-400 border-gray-500/20", icon: <Calendar className="w-3 h-3" />, label: "Planned" };
    default:
      return { color: "bg-gray-500/10 text-gray-400 border-gray-500/20", icon: <Calendar className="w-3 h-3" />, label: "Unknown" };
  }
}
