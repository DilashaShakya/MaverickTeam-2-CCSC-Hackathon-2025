// src/app/student/[id]/StudentDashboard.tsx
"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Lock } from "lucide-react";
import StudentHeader from "./components/StudentHeader";
import YearTabs from "./components/YearTabs";
import SemesterColumn from "./components/SemesterColumn";
import CreditSummary from "./components/CreditSummary";
import AddCourseModal from "./components/AddCourseModal";
import { Course } from "./components/CourseCard";



/** ------- Mock data (unchanged) ------- */
const mockStudentData = {
  name: "Alex Johnson",
  studentId: "SID-2024-001",
  major: "Computer Science",
  expectedGraduation: "Spring 2026",
  totalCredits: 60,
  requiredCredits: 120,
  degreeProgress: 50,
  currentYear: 3,
  currentSemester: "Fall" as "Fall" | "Spring",
};

const mockCourses: Course[] = [
  // Year 1 - Completed (uneditable)
  { id:1, code:"ENGL 101", name:"English Composition", credits:3, semester:"Fall 2021",   year:1, status:"completed" },
  { id:2, code:"MATH 141", name:"Calculus I", credits:4, semester:"Fall 2021",   year:1, status:"completed" },
  { id:3, code:"CS 121",   name:"Introduction to Programming", credits:3, semester:"Spring 2022", year:1, status:"completed" },
  { id:4, code:"PHYS 151", name:"Physics I", credits:4, semester:"Spring 2022", year:1, status:"completed" },
  
  // Year 2 - Completed (uneditable)
  { id:5, code:"MATH 247", name:"Calculus II", credits:4, semester:"Fall 2022",   year:2, status:"completed" },
  { id:6, code:"CS 235",   name:"Data Structures", credits:3, semester:"Fall 2022",   year:2, status:"completed" },
  { id:7, code:"CS 250",   name:"Computer Organization", credits:3, semester:"Spring 2023", year:2, status:"completed" },
  { id:8, code:"MATH 248", name:"Linear Algebra", credits:3, semester:"Spring 2023", year:2, status:"completed" },
  
  // Year 3 - Current year (Fall editable, Spring planned)
  { id:9, code:"CS 312",   name:"Algorithms", credits:3, semester:"Fall 2023",   year:3, status:"in-progress" },
  { id:10, code:"CS 330",  name:"Software Engineering", credits:3, semester:"Fall 2023",   year:3, status:"in-progress" },
  { id:11, code:"CS 340",  name:"Database Systems", credits:3, semester:"Spring 2024", year:3, status:"planned" },
  { id:12, code:"CS 350",  name:"Operating Systems", credits:3, semester:"Spring 2024", year:3, status:"planned" },
  
  // Year 4 - Future (all editable)
  { id:13, code:"CS 410",  name:"Computer Networks", credits:3, semester:"Fall 2024",   year:4, status:"planned" },
  { id:14, code:"CS 420",  name:"Machine Learning", credits:3, semester:"Fall 2024",   year:4, status:"planned" },
  { id:15, code:"CS 450",  name:"Capstone Project", credits:3, semester:"Spring 2025", year:4, status:"planned" },
  { id:16, code:"CS 460",  name:"Senior Seminar", credits:3, semester:"Spring 2025", year:4, status:"planned" },
];
/** ------------------------------------- */

// Checks if the year/semester is editable
function isYearEditable(year: number, semester: "Fall" | "Spring") {
  // Past years are never editable
  if (year < mockStudentData.currentYear) return false;
  
  // Future years are always editable
  if (year > mockStudentData.currentYear) return true;
  
  // For current year, only future semesters are editable
  if (year === mockStudentData.currentYear) {
    if (mockStudentData.currentSemester === "Fall") {
      // If currently in Fall, only Spring of current year is editable
      return semester === "Spring";
    } else if (mockStudentData.currentSemester === "Spring") {
      // If currently in Spring, current year is done, so nothing is editable
      return false;
    }
  }
  
  return false;
}

export default function StudentDashboard() {
  const [selectedYear, setSelectedYear] = useState(mockStudentData.currentYear);
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<{
    year: number;
    semester: "Fall" | "Spring";
  } | null>(null);

  // Function to open the add course modal
  const openAddCourseModal = (year: number, semester: "Fall" | "Spring") => {
    setModalData({ year, semester });
    setModalOpen(true);
  };

  // Function to add a new course from modal
  const addCourse = (courseData: Omit<Course, 'id'>) => {
    const newCourse: Course = {
      id: Date.now(), // Simple ID generation
      ...courseData
    };
    
    setCourses(prev => [...prev, newCourse]);
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <StudentHeader
        name={mockStudentData.name}
        studentId={mockStudentData.studentId}
        major={mockStudentData.major}
        expectedGraduation={mockStudentData.expectedGraduation}
        totalCredits={mockStudentData.totalCredits}
        requiredCredits={mockStudentData.requiredCredits}
        degreeProgressPercent={mockStudentData.degreeProgress}
      />

      <Tabs defaultValue="plan" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="plan">Four-Year Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Academic Plan Overview
              </CardTitle>
              <CardDescription>Your complete four-year course schedule with status tracking</CardDescription>
            </CardHeader>

            <CardContent>
              {/* Year selector */}
              <YearTabs
                currentYear={mockStudentData.currentYear}
                selectedYear={selectedYear}
                onChange={setSelectedYear}
              />

              {/* Two semesters */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SemesterColumn
                  title={`Fall ${2022 + selectedYear}`}
                  selectedYear={selectedYear}
                  semesterLabel="Fall"
                  courses={courses}
                  isEditable={isYearEditable(selectedYear, "Fall")}
                  onAddCourse={() => openAddCourseModal(selectedYear, "Fall")}
                />

                <SemesterColumn
                  title={`Spring ${2023 + selectedYear}`}
                  selectedYear={selectedYear}
                  semesterLabel="Spring"
                  courses={courses}
                  isEditable={isYearEditable(selectedYear, "Spring")}
                  onAddCourse={() => openAddCourseModal(selectedYear, "Spring")}
                />
              </div>

              <CreditSummary selectedYear={selectedYear} courses={courses} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Course Modal */}
      {modalData && (
        <AddCourseModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          onAddCourse={addCourse}
          year={modalData.year}
          semester={modalData.semester}
        />
      )}
    </div>
  );
}
