"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Course } from "./CourseCard";

interface AddCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddCourse: (course: Omit<Course, 'id'>) => void;
  year: number;
  semester: "Fall" | "Spring";
}

export default function AddCourseModal({
  open,
  onOpenChange,
  onAddCourse,
  year,
  semester
}: AddCourseModalProps) {
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    credits: 3
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code.trim() || !formData.name.trim()) {
      return;
    }

    const newCourse: Omit<Course, 'id'> = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      credits: formData.credits,
      semester: `${semester} ${2022 + year}`,
      year: year,
      status: "planned"
    };

    onAddCourse(newCourse);
    
    // Reset form
    setFormData({
      code: "",
      name: "",
      credits: 3
    });
    
    onOpenChange(false);
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white/95 backdrop-blur border border-yellow-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-800">
            <span>📚</span> Add New Course
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            Add a new course for {semester} {2022 + year}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-slate-700 flex items-center gap-1">
              <span>🏷️</span> Course Code
            </Label>
            <Input
              id="code"
              placeholder="e.g., CS 101"
              value={formData.code}
              onChange={(e) => handleInputChange("code", e.target.value)}
              className="border-yellow-200 focus:border-yellow-400 focus:ring-yellow-100"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-700 flex items-center gap-1">
              <span>📖</span> Course Name
            </Label>
            <Input
              id="name"
              placeholder="e.g., Introduction to Programming"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className="border-yellow-200 focus:border-yellow-400 focus:ring-yellow-100"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="credits" className="text-slate-700 flex items-center gap-1">
              <span>⚖️</span> Credits
            </Label>
            <Input
              id="credits"
              type="number"
              min="1"
              max="6"
              value={formData.credits}
              onChange={(e) => handleInputChange("credits", parseInt(e.target.value) || 3)}
              className="border-yellow-200 focus:border-yellow-400 focus:ring-yellow-100"
              required
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-yellow-200 to-pink-200 text-slate-800 hover:from-yellow-300 hover:to-pink-300 shadow-md"
            >
              <span className="flex items-center gap-1">
                <span>➕</span> Add Course
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
