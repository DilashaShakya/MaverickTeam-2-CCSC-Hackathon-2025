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
  const getYearEmoji = (year: number) => {
    switch (year) {
      case 1: return "🌱";
      case 2: return "🌿";
      case 3: return "🌳";
      case 4: return "🎓";
      default: return "📚";
    }
  };

  return (
    <div className="flex gap-2 mb-6">
      {[1,2,3,4].map((year) => (
        <Button
          key={year}
          variant={selectedYear === year ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(year)}
          className={`min-w-[100px] relative transition-all ${
            selectedYear === year 
              ? "bg-gradient-to-r from-yellow-200 to-pink-200 border-yellow-300 text-slate-800 shadow-lg" 
              : "bg-white/80 backdrop-blur border-yellow-200 text-slate-700 hover:bg-white/90 hover:shadow-md"
          }`}
        >
          <span className="flex items-center gap-1">
            <span className="text-lg">{getYearEmoji(year)}</span>
            Year {year}
            {year < currentYear && <span className="ml-1">🔒</span>}
          </span>
        </Button>
      ))}
    </div>
  );
}
