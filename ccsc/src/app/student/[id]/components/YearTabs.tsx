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
  return (
    <div className="flex gap-2 mb-6">
      {[1,2,3,4].map((year) => (
        <Button
          key={year}
          variant={selectedYear === year ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(year)}
          className="min-w-[80px] relative"
        >
          Year {year}
          {year < currentYear && <Lock className="w-3 h-3 ml-1 text-muted-foreground" />}
        </Button>
      ))}
    </div>
  );
}
