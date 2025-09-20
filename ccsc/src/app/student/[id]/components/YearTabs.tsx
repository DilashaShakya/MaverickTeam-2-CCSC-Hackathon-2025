// src/app/student/[id]/components/YearTabs.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export default function YearTabs({
  currentYear,
  selectedYear,
  onChange,
}: {
  currentYear: number;
  selectedYear: number;
  onChange: (year: number) => void;
}) {
  const getYearIcon = (year: number) => {
    switch (year) {
      case 1: return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
      case 2: return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
      case 3: return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      );
      case 4: return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      );
      default: return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      );
    }
  };

  return (
    <div className="flex gap-2 mb-8">
      {[1,2,3,4].map((year) => (
        <Button
          key={year}
          variant={selectedYear === year ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(year)}
          className={`min-w-[120px] relative transition-all ${
            selectedYear === year 
              ? "bg-black text-white border-black shadow-sm hover:bg-gray-800 hover:border-gray-800" 
              : "glassmorphism glassmorphism-hover text-black"
          }`}
        >
          <span className="flex items-center gap-2">
            <div className={`p-1 rounded ${selectedYear === year ? 'bg-yellow-400/20' : 'bg-yellow-100'}`}>
              {getYearIcon(year)}
            </div>
            <span className="font-medium">Year {year}</span>
            {year < currentYear && (
              <Lock className="w-3 h-3 ml-1 opacity-60" />
            )}
          </span>
        </Button>
      ))}
    </div>
  );
}
