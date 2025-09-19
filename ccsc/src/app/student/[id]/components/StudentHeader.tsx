// src/app/student/[id]/components/StudentHeader.tsx
"use client";


import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { BookOpen, GraduationCap, User, Clock, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function StudentHeader({
  name,
  studentId,
  major,
  expectedGraduation,
  totalCredits,
  requiredCredits,
  degreeProgressPercent,
  semestersLeft,
}: {
  name: string;
  studentId: string;
  major: string;
  expectedGraduation: string;
  totalCredits: number;
  requiredCredits: number;
  degreeProgressPercent: number;
  semestersLeft: number;
}) {
  const router = useRouter();

  const handleSignOut = () => {
    // Clear any stored authentication data (if any)
    // For now, just redirect to login page
    router.push('/login');
  };
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-200 to-pink-200 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-2xl">🎓</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">{name}</h1>
            <p className="text-slate-600">{studentId} • {major}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-slate-600">Expected Graduation</p>
            <p className="font-medium text-slate-800 flex items-center gap-1">
              <span>🎯</span> {expectedGraduation}
            </p>
          </div>
          <Button
            onClick={handleSignOut}
            variant="outline"
            size="sm"
            className="bg-white/80 backdrop-blur border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all shadow-md"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white/80 backdrop-blur border border-yellow-200 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <span>📚</span> Credits Earned
                </p>
                <p className="text-2xl font-bold text-yellow-600">{totalCredits}</p>
              </div>
              <div className="text-3xl">📖</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur border border-pink-200 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <span>🎯</span> Degree Progress
                </p>
                <p className="text-2xl font-bold text-pink-600">{degreeProgressPercent}%</p>
              </div>
              <div className="text-3xl">🏆</div>
            </div>
            <Progress value={degreeProgressPercent} className="mt-2 bg-pink-100" />
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur border border-orange-200 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <span>⏰</span> Semesters Left
                </p>
                <p className="text-2xl font-bold text-orange-600">{semestersLeft}</p>
                <p className="text-xs text-slate-500">until graduation</p>
              </div>
              <div className="text-3xl">⏳</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
