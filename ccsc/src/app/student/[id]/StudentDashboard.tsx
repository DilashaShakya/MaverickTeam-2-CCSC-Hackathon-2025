// src/app/student/[id]/StudentDashboard.tsx
"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Lock } from "lucide-react";
import StudentHeader from "./components/StudentHeader";
import YearTabs from "./components/YearTabs";
import SemesterColumn from "./components/SemesterColumn";
import CreditSummary from "./components/CreditSummary";
import AddCourseModal from "./components/AddCourseModal";
import MotivationalBook from "./components/MotivationalDoor";
import { Course } from "./components/CourseCard";
import { studentDataService, UIStudent, UICourse } from "../../Data/studentDataService";



// Convert UI data to Course format for components
const convertToCourse = (uiCourse: UICourse): Course => ({
  id: uiCourse.id,
  code: uiCourse.code,
  name: uiCourse.name,
  credits: uiCourse.credits,
  semester: uiCourse.semester,
  year: uiCourse.year,
  status: uiCourse.status,
  courseId: uiCourse.courseId,
  semesterCode: uiCourse.semesterCode
});

// Checks if the year/semester is editable based on actual calendar date
function isYearEditable(academicYear: number, semester: "Fall" | "Spring", studentId: string) {
  // Get the actual calendar year for this academic year
  const calendarYear = studentDataService.getCalendarYearForAcademicYear(studentId, academicYear);
  
  // Get current actual calendar date
  const now = new Date();
  const currentCalendarYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11, where 0=Jan, 11=Dec
  // Spring: Jan-Aug (months 0-7), Fall: Aug-Dec (months 8-11)
  const currentCalendarSemester: "Fall" | "Spring" = currentMonth <= 7 ? "Spring" : "Fall";
  
  // Debug: Show what the system thinks the current date is
  console.log(`Current date: ${now.toDateString()}, Year: ${currentCalendarYear}, Month: ${currentMonth}, Semester: ${currentCalendarSemester}`);
  
  console.log(`isYearEditable: academicYear=${academicYear}, semester=${semester}, calendarYear=${calendarYear}, currentCalendarYear=${currentCalendarYear}, currentCalendarSemester=${currentCalendarSemester}`);
  
  // Past calendar years are never editable
  if (calendarYear < currentCalendarYear) {
    console.log(`  -> Past calendar year (${calendarYear} < ${currentCalendarYear}), not editable`);
    return false;
  }
  
  // Future calendar years are always editable
  if (calendarYear > currentCalendarYear) {
    console.log(`  -> Future calendar year (${calendarYear} > ${currentCalendarYear}), editable`);
    return true;
  }
  
  // For current calendar year, only current and future semesters are editable
  if (calendarYear === currentCalendarYear) {
    if (currentCalendarSemester === "Fall") {
      // If currently in Fall (Aug-Dec), only Fall (current) is editable, Spring is past
      const editable = semester === "Fall";
      console.log(`  -> Current calendar year, Fall semester (Aug-Dec), ${semester} semester: ${editable ? 'editable' : 'not editable (Spring already passed)'}`);
      return editable;
    } else if (currentCalendarSemester === "Spring") {
      // If currently in Spring (Jan-Aug), both Spring (current) and Fall (future) are editable
      console.log(`  -> Current calendar year, Spring semester (Jan-Aug), ${semester} semester: editable`);
      return true;
    }
  }
  
  console.log(`  -> Default case, not editable`);
  return false;
}

// Helper function to check if a semester is the current semester
function isCurrentSemester(year: number, semester: "Fall" | "Spring", currentYear: number, currentSemester: "Fall" | "Spring"): boolean {
  return year === currentYear && semester === currentSemester;
}

// Helper function to format graduation date
function formatGraduationDate(expGradDate: string): string {
  const match = expGradDate.match(/(fa|sp)(\d{4})/);
  if (!match) {
    return expGradDate;
  }
  
  const [, semester, year] = match;
  const semesterName = semester === 'fa' ? 'Fall' : 'Spring';
  return `${semesterName} ${year}`;
}

export default function StudentDashboard({ params }: { params: { id: string } }) {
  const [student, setStudent] = useState<UIStudent | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedYear, setSelectedYear] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<{
    year: number;
    semester: "Fall" | "Spring";
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load student data on component mount
  useEffect(() => {
    const loadStudentData = async () => {
      try {
        setLoading(true);
        console.log('Loading student data for ID:', params.id);
        await studentDataService.initialize();
        
        const studentData = studentDataService.getStudentById(params.id);
        console.log('Found student data:', studentData);
        if (!studentData) {
          setError(`Student with ID ${params.id} not found`);
          return;
        }
        
            setStudent(studentData);
            setSelectedYear(studentData.currentYear);
            
            console.log(`Student data for ${params.id}:`, studentData);
            console.log(`Student current year: ${studentData.currentYear}, current semester: ${studentData.currentSemester}`);
            
            const studentCourses = studentDataService.getStudentCourses(params.id);
            console.log(`Student courses:`, studentCourses);
            setCourses(studentCourses.map(convertToCourse));
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load student data');
      } finally {
        setLoading(false);
      }
    };

    loadStudentData();
  }, [params.id]);

  // Function to open the add course modal
  const openAddCourseModal = (year: number, semester: "Fall" | "Spring") => {
    setModalData({ year, semester });
    setModalOpen(true);
  };

  // Function to add a new course from modal
  const addCourse = (courseData: Omit<Course, 'id'>) => {
    // Convert semester format from "Fall 2025" to "fa2025"
    const semesterParts = courseData.semester.split(' ');
    const semesterName = semesterParts[0].toLowerCase();
    const year = semesterParts[1];
    const semesterCode = semesterName.substring(0, 2); // "fall" -> "fa", "spring" -> "sp"
    const formattedSemester = `${semesterCode}${year}`;
    
    // Find the course ID from the available courses
    const availableCourses = studentDataService.getAvailableCoursesForSemester(formattedSemester);
    const selectedCourse = availableCourses.find(course => 
      course.code === courseData.code && course.name === courseData.name
    );
    
    if (selectedCourse) {
      // Add to the data service (this will persist the course)
      studentDataService.addPlannedCourse(params.id, selectedCourse.crsId, formattedSemester);
      
      // Reload the courses to reflect the new addition
      const updatedCourses = studentDataService.getStudentCourses(params.id);
      setCourses(updatedCourses);
      
      console.log(`Added course ${selectedCourse.crsId} for student ${params.id} in ${formattedSemester}`);
    } else {
      console.error('Could not find course in available courses:', courseData);
    }
  };

  // Function to remove a course
  const removeCourse = (courseId: string | number) => {
    setCourses(prev => prev.filter(course => course.id !== courseId));
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading student data...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !student) {
    return (
      <div className="min-h-screen bg-background text-foreground p-6 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">Error</h1>
          <p className="text-muted-foreground">{error || 'Student not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-orange-50 text-foreground p-6">
     
      
      
      
      <StudentHeader
        name={student.name}
        studentId={student.stdId}
        major="Computer Science" // Default major since not in CSV
        expectedGraduation={formatGraduationDate(student.expGradDate)}
        totalCredits={student.totalCredits}
        requiredCredits={student.requiredCredits}
        degreeProgressPercent={student.degreeProgress}
        semestersLeft={student.semestersLeft}
      />

      <Tabs defaultValue="plan" className="space-y-6">
        <TabsList className="bg-white/80 backdrop-blur border border-yellow-200 shadow-lg">
          <TabsTrigger value="plan" className="flex items-center gap-2">
            <span>📋</span> Four-Year Plan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="space-y-6">
          <Card className="bg-white/80 backdrop-blur border border-yellow-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>🎓</span> Academic Plan Overview
              </CardTitle>
              <CardDescription>Your complete four-year course schedule with status tracking</CardDescription>
            </CardHeader>

            <CardContent>
              {/* Year selector */}
              <YearTabs
                currentYear={student.currentYear}
                selectedYear={selectedYear}
                onChange={setSelectedYear}
              />

              {/* Two semesters */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SemesterColumn
                  title={`Spring ${studentDataService.getCalendarYearForAcademicYear(params.id, selectedYear)}${isCurrentSemester(selectedYear, "Spring", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                  selectedYear={selectedYear}
                  semesterLabel="Spring"
                  courses={courses}
                  isEditable={isYearEditable(selectedYear, "Spring", params.id)}
                  onAddCourse={() => openAddCourseModal(selectedYear, "Spring")}
                  onRemoveCourse={removeCourse}
                  currentStudentId={params.id}
                />

                <SemesterColumn
                  title={`Fall ${studentDataService.getCalendarYearForAcademicYear(params.id, selectedYear)}${isCurrentSemester(selectedYear, "Fall", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                  selectedYear={selectedYear}
                  semesterLabel="Fall"
                  courses={courses}
                  isEditable={isYearEditable(selectedYear, "Fall", params.id)}
                  onAddCourse={() => openAddCourseModal(selectedYear, "Fall")}
                  onRemoveCourse={removeCourse}
                  currentStudentId={params.id}
                />
              </div>

              <CreditSummary selectedYear={selectedYear} courses={courses} />
            </CardContent>
          </Card>

          {/* Motivational Book */}
          <div className="mt-8 flex justify-center">
            <div className="w-full max-w-md">
              <MotivationalBook />
            </div>
          </div>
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
          availableCourses={studentDataService.getAvailableCoursesForSemester(
            `${modalData.semester.toLowerCase().substring(0, 2)}${studentDataService.getCalendarYearForAcademicYear(params.id, modalData.year)}`
          )}
        />
      )}
    </div>
  );
}
