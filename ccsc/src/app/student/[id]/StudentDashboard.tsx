// src/app/student/[id]/StudentDashboard.tsx
"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Lock } from "lucide-react";
import StudentHeader from "./components/StudentHeader";
import YearTabs from "./components/YearTabs";
import SemesterColumn from "./components/SemesterColumn";
import AddCourseModal from "./components/AddCourseModal";
import MotivationalBook from "./components/MotivationalDoor";
import ActionButtons from "./components/ActionButtons";
import { Course } from "./components/CourseCard";
import { studentDataService, UIStudent, UICourse } from "../../Data/studentDataService";
import { useHistoryState } from "./hooks/useHistoryState";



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
  // Spring: Jan-Jul (months 0-6), Fall: Aug-Dec (months 7-11)
  const currentCalendarSemester: "Fall" | "Spring" = currentMonth >= 7 ? "Fall" : "Spring";
  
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
      // If currently in Fall (Aug-Dec), both Fall (current) and Spring (future) are editable
      console.log(`  -> Current calendar year, Fall semester (Aug-Dec), ${semester} semester: editable`);
      return true;
    } else if (currentCalendarSemester === "Spring") {
      // If currently in Spring (Jan-Jul), both Spring (current) and Fall (future) are editable
      console.log(`  -> Current calendar year, Spring semester (Jan-Jul), ${semester} semester: editable`);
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

// Helper function to determine if a student starts in Fall semester
function startsInFallSemester(expGradDate: string): boolean {
  const match = expGradDate.match(/(fa|sp)(\d{4})/);
  if (!match) return true; // Default to Fall if can't determine
  
  const [, semester] = match;
  // If graduating in Fall, they started in Spring (and vice versa)
  // Because a 4-year program is 8 semesters
  return semester === 'sp'; // Spring graduation means Fall start
}

export default function StudentDashboard({ params }: { params: { id: string } }) {
  const [student, setStudent] = useState<UIStudent | null>(null);
  const {
    state: courses,
    setState: setCourses,
    undo: undoHistory,
    redo: redoHistory,
    canUndo,
    canRedo
  } = useHistoryState<Course[]>([]);

  const undo = () => {
    undoHistory();
  };

  const redo = () => {
    redoHistory();
  };
  const [isSaving, setIsSaving] = useState(false);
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
    const updatedCourses = courses.filter(course => course.id !== courseId);
    setCourses(updatedCourses);
  };

  // Function to save changes
  const saveChanges = async () => {
    try {
      setIsSaving(true);
      
      // First, get the current planned.csv content
      const currentDataResponse = await fetch('/api/csv/planned.csv');
      if (!currentDataResponse.ok) {
        throw new Error('Failed to fetch current data');
      }
      const currentData = await currentDataResponse.text();
      
      // Parse current CSV data
      const [header, ...rows] = currentData.split('\n');
      const otherStudentsData = rows
        .filter(row => row.trim()) // Remove empty lines
        .filter(row => {
          const [, stdId] = row.split(',');
          // Remove quotes and spaces to match the ID format
          const cleanStdId = stdId.replace(/['\s]/g, '');
          return cleanStdId !== params.id;
        });
      
      // Get current student's planned courses (not enrolled)
      console.log(`Total courses: ${courses.length}`);
      console.log(`Courses to save:`, courses.filter(course => typeof course.id === 'string' && !course.id.startsWith('enrollment-')));
      
      const plannedCourses = courses
        .filter(course => typeof course.id === 'string' && !course.id.startsWith('enrollment-'))
        .map(course => {
          // Extract semester code and year directly from the semester string (e.g., "Spring 2026" -> "sp2026")
          const semesterParts = course.semester.split(' ');
          const semesterName = semesterParts[0].toLowerCase();
          const year = semesterParts[1];
          const semesterCode = semesterName.substring(0, 2) + year; // "spring" -> "sp", "fall" -> "fa"
          console.log(`Saving course: ${course.code} (${course.courseId}) for ${params.id} in ${semesterCode}`);
          return `'${course.courseId}','${params.id}','${semesterCode}'`;
        });
      
      // Combine data
      const newData = [
        'crs id,std id,sem', // Use exact header from file
        ...otherStudentsData,
        ...plannedCourses
      ].filter(line => line.trim()).join('\n');
      
      // Save to planned.csv
      const response = await fetch('/api/csv/planned.csv', {
        method: 'PUT',
        body: newData,
        headers: {
          'Content-Type': 'text/csv',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to save changes');
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      // You might want to show an error toast here
    } finally {
      setIsSaving(false);
    }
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
    <div className="min-h-screen app-background text-black p-6 relative">
     
      
      
      
      <StudentHeader
        name={student.name}
        studentId={student.stdId}
        expectedGraduation={formatGraduationDate(student.expGradDate)}
        totalCredits={student.totalCredits}
        requiredCredits={student.requiredCredits}
        degreeProgressPercent={student.degreeProgress}
        semestersLeft={student.semestersLeft}
      />

      <Tabs defaultValue="plan" className="space-y-8">
        <TabsList className="glassmorphism glassmorphism-hover p-1">
          <TabsTrigger value="plan" className="flex items-center gap-2 px-6 py-3 text-sm font-medium data-[state=active]:bg-yellow-400 data-[state=active]:text-black data-[state=inactive]:text-gray-600 hover:text-black hover:bg-yellow-50 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Academic Plan
          </TabsTrigger>
          <TabsTrigger value="classes" className="flex items-center gap-2 px-6 py-3 text-sm font-medium data-[state=active]:bg-yellow-400 data-[state=active]:text-black data-[state=inactive]:text-gray-600 hover:text-black hover:bg-yellow-50 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Course Catalog
          </TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="space-y-8">
          <Card className="glassmorphism glassmorphism-hover">
            <CardHeader className="pb-6">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold text-black">
                <div className="p-2 bg-yellow-100 rounded-lg">
                      <Calendar className="w-5 h-5 text-black" />
                    </div>
                Academic Plan Overview
                  </CardTitle>
                  <CardDescription className="text-gray-600 mt-2">Your complete four-year course schedule with status tracking</CardDescription>
                </div>
                <ActionButtons
                  onSave={saveChanges}
                  onUndo={undo}
                  onRedo={redo}
                  canUndo={canUndo}
                  canRedo={canRedo}
                  isSaving={isSaving}
                />
              </div>
            </CardHeader>

            <CardContent>
              {/* Academic Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-700">Academic Progress</h4>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full border border-gray-300 bg-white flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-yellow-400" style={{clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)'}}></div>
                      <div className="absolute inset-0 bg-black" style={{clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)'}}></div>
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <div className="w-full h-6 bg-gray-100 rounded-full overflow-hidden" style={{
                    backgroundImage: `repeating-linear-gradient(
                      45deg,
                      transparent,
                      transparent 4px,
                      rgba(0,0,0,0.05) 4px,
                      rgba(0,0,0,0.05) 8px
                    )`
                  }}>
                    <div 
                      className="h-full bg-gray-200 rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                      style={{
                        width: `${student.degreeProgress}%`,
                        backgroundImage: `repeating-linear-gradient(
                          45deg,
                          transparent,
                          transparent 4px,
                          rgba(0,0,0,0.05) 4px,
                          rgba(0,0,0,0.05) 8px
                        )`
                      }}
                    >
                      <span className="text-sm font-medium text-gray-600">Keep going!</span>
                    </div>
                  </div>

                </div>

              </div>

              {/* Year selector */}
              <YearTabs
                currentYear={student.currentYear}
                selectedYear={selectedYear}
                onChange={setSelectedYear}
              />

              {/* Two semesters */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(() => {
                  const baseYear = studentDataService.getCalendarYearForAcademicYear(params.id, selectedYear);
                  
                  if (startsInFallSemester(student.expGradDate)) {
                    // Fall -> Spring order
                    return (
                      <>
                        <SemesterColumn
                          title={`Fall ${baseYear}${isCurrentSemester(selectedYear, "Fall", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                          selectedYear={selectedYear}
                          semesterLabel="Fall"
                          courses={courses}
                          isEditable={isYearEditable(selectedYear, "Fall", params.id)}
                          onAddCourse={() => openAddCourseModal(selectedYear, "Fall")}
                          onRemoveCourse={removeCourse}
                          currentStudentId={params.id}
                        />
                        <SemesterColumn
                          title={`Spring ${baseYear + 1}${isCurrentSemester(selectedYear, "Spring", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                          selectedYear={selectedYear}
                          semesterLabel="Spring"
                          courses={courses}
                          isEditable={isYearEditable(selectedYear, "Spring", params.id)}
                          onAddCourse={() => openAddCourseModal(selectedYear, "Spring")}
                          onRemoveCourse={removeCourse}
                          currentStudentId={params.id}
                        />
                      </>
                    );
                  } else {
                    // Spring -> Fall order
                    return (
                      <>
                        <SemesterColumn
                          title={`Spring ${baseYear}${isCurrentSemester(selectedYear, "Spring", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                          selectedYear={selectedYear}
                          semesterLabel="Spring"
                          courses={courses}
                          isEditable={isYearEditable(selectedYear, "Spring", params.id)}
                          onAddCourse={() => openAddCourseModal(selectedYear, "Spring")}
                          onRemoveCourse={removeCourse}
                          currentStudentId={params.id}
                        />
                        <SemesterColumn
                          title={`Fall ${baseYear}${isCurrentSemester(selectedYear, "Fall", student.currentYear, student.currentSemester) ? " (In Progress)" : ""}`}
                          selectedYear={selectedYear}
                          semesterLabel="Fall"
                          courses={courses}
                          isEditable={isYearEditable(selectedYear, "Fall", params.id)}
                          onAddCourse={() => openAddCourseModal(selectedYear, "Fall")}
                          onRemoveCourse={removeCourse}
                          currentStudentId={params.id}
                        />
                      </>
                    );
                  }
                })()}
              </div>

              {/* Credit summary removed as it's redundant with the course cards */}
            </CardContent>
          </Card>

          {/* Motivational Book */}
          <div className="mt-8 flex justify-center">
            <div className="w-full max-w-md">
              <MotivationalBook studentName={student.name} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="classes" className="space-y-8">
          <Card className="glassmorphism glassmorphism-hover">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-3 text-xl font-semibold text-black">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                Course Catalog
              </CardTitle>
              <CardDescription className="text-gray-600 mt-2">Complete list of all courses you have taken or plan to take</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Group courses by status */}
                {["completed", "in-progress", "planned"].map((status) => {
                  const statusCourses = courses.filter(course => course.status === status);
                  if (statusCourses.length === 0) return null;

                  const statusInfoMap = {
                    completed: { 
                      icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ), 
                      label: "Completed", 
                      color: "text-green-700", 
                      bgColor: "bg-green-50 border-green-200" 
                    },
                    "in-progress": { 
                      icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ), 
                      label: "In Progress", 
                      color: "text-yellow-700", 
                      bgColor: "bg-yellow-50 border-yellow-200" 
                    },
                    planned: { 
                      icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      ), 
                      label: "Planned", 
                      color: "text-amber-700", 
                      bgColor: "bg-amber-50 border-amber-200" 
                    }
                  };
                  
                  const statusInfo = statusInfoMap[status as keyof typeof statusInfoMap];

                  return (
                    <div key={status} className="space-y-4">
                      <div className={`flex items-center gap-3 p-4 rounded-lg border ${statusInfo.bgColor}`}>
                        <div className={`p-2 rounded-lg ${statusInfo.color.replace('text-', 'bg-').replace('-700', '-100')}`}>
                          {statusInfo.icon}
                        </div>
                        <h3 className={`font-semibold text-lg ${statusInfo.color}`}>
                          {statusInfo.label}
                        </h3>
                        <span className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color.replace('text-', 'bg-').replace('-700', '-100')} ${statusInfo.color}`}>
                          {statusCourses.length} course{statusCourses.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      
                      <div className="grid gap-3">
                        {statusCourses.map((course) => (
                          <div key={course.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="flex flex-col">
                                <span className="font-mono text-sm font-semibold text-black">{course.code}</span>
                                <span className="text-sm text-gray-600">{course.name}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-6 text-sm">
                              <span className="text-gray-500">{course.semester}</span>
                              <span className="font-semibold text-black bg-gray-100 px-3 py-1 rounded-full">
                                {course.credits} credit{course.credits !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {courses.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-black mb-2">No courses found</h3>
                    <p className="text-gray-500">Start by adding courses to your academic plan.</p>
                  </div>
                )}
              </div>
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
          calendarYear={modalData.semester === "Spring" ? studentDataService.getCalendarYearForAcademicYear(params.id, modalData.year) + 1 : studentDataService.getCalendarYearForAcademicYear(params.id, modalData.year)}
          availableCourses={studentDataService.getAvailableCoursesForSemester(
            `${modalData.semester === "Fall" ? "fa" : "sp"}${modalData.semester === "Spring" ? studentDataService.getCalendarYearForAcademicYear(params.id, modalData.year) + 1 : studentDataService.getCalendarYearForAcademicYear(params.id, modalData.year)}`
          )}
          existingCourses={courses}
        />
      )}
    </div>
  );
}


