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
  expectedGraduation,
  totalCredits,
  requiredCredits,
  degreeProgressPercent,
  semestersLeft,
}: {
  name: string;
  studentId: string;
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
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center border border-gray-800">
            <GraduationCap className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-black">{name}</h1>
            <p className="text-gray-600 font-mono text-sm">{studentId}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-sm text-gray-500">Expected Graduation</p>
            <div className="font-semibold text-black flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-100 rounded-full flex items-center justify-center">
                <svg className="w-2.5 h-2.5 text-black" fill="currentColor" viewBox="0 0 8 8">
                  <circle cx="4" cy="4" r="3"/>
                </svg>
              </div>
              {expectedGraduation}
            </div>
          </div>
          <Button
            onClick={handleSignOut}
            variant="outline"
            size="sm"
            className="group bg-gradient-to-r from-white via-yellow-300 to-yellow-600 text-black border-2 border-black hover:from-gray-50 hover:via-yellow-400 hover:to-yellow-700 transition-all duration-300"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <defs>
                <linearGradient id="signOutGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="50%" stopColor="#000000" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                fill="url(#signOutGradient)"
                className="group-hover:fill-black transition-all duration-300"
              />
            </svg>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-black/80 backdrop-blur-md border border-gray-800/30 shadow-lg rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <BookOpen className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-sm font-medium text-white/80">Credits Earned</p>
                </div>
                <p className="text-3xl font-bold text-white">{totalCredits}</p>
                <p className="text-xs text-white/60">credits earned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-300/80 backdrop-blur-md border border-yellow-400/30 shadow-lg rounded-2xl">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-black/20 rounded-lg">
                  <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-black/80">Degree Progress</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-black">{degreeProgressPercent}%</p>
                <Progress value={degreeProgressPercent} className="mt-3 bg-gray-300 progress-black" />
                <div>
                  <p className="text-xs text-black/60 mt-1">based on graduation</p>
                  <p className="text-sm text-slate-500">{totalCredits} / {requiredCredits} credits</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/80 backdrop-blur-md border border-gray-800/30 shadow-lg rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-sm font-medium text-white/80">Semesters Left</p>
                </div>
                <p className="text-3xl font-bold text-white">{semestersLeft}</p>
                <p className="text-xs text-white/60">until graduation</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
