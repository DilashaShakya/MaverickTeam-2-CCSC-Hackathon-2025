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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Course</DialogTitle>
          <DialogDescription>
            Add a new course for {semester} {2022 + year}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Course Code</Label>
            <Input
              id="code"
              placeholder="e.g., CS 101"
              value={formData.code}
              onChange={(e) => handleInputChange("code", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Course Name</Label>
            <Input
              id="name"
              placeholder="e.g., Introduction to Programming"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="credits">Credits</Label>
            <Input
              id="credits"
              type="number"
              min="1"
              max="6"
              value={formData.credits}
              onChange={(e) => handleInputChange("credits", parseInt(e.target.value) || 3)}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Course
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
