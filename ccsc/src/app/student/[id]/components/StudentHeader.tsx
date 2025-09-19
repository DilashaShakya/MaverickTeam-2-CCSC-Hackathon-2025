// src/app/student/[id]/components/StudentHeader.tsx
"use client";


import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, GraduationCap, User } from "lucide-react";

export default function StudentHeader({
  name,
  studentId,
  major,
  expectedGraduation,
  totalCredits,
  requiredCredits,
  degreeProgressPercent,
}: {
  name: string;
  studentId: string;
  major: string;
  expectedGraduation: string;
  totalCredits: number;
  requiredCredits: number;
  degreeProgressPercent: number;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">{name}</h1>
            <p className="text-muted-foreground">{studentId} • {major}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Expected Graduation</p>
          <p className="font-medium">{expectedGraduation}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Credits Earned</p>
                <p className="text-2xl font-bold text-primary">{totalCredits}</p>
                <p className="text-xs text-muted-foreground">of {requiredCredits}</p>
              </div>
              <BookOpen className="w-8 h-8 text-primary/60" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Degree Progress</p>
                <p className="text-2xl font-bold">{degreeProgressPercent}%</p>
              </div>
              <GraduationCap className="w-8 h-8 text-accent/60" />
            </div>
            <Progress value={degreeProgressPercent} className="mt-2" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
