'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  BarChart3,
  PieChart,
  Activity,
  CheckCircle,
  Clock,
  ArrowLeft
} from "lucide-react";
import { 
  Course, 
  Student, 
  Section, 
  Enrollment, 
  Planned, 
  conflict 
} from '../Data/interfaces';
import { parseAllCSVFilesFromPublic } from '../Data/csvParser';
import { findConflicts } from '../Data/conflictReport';

// Constants
const SEMESTERS = ['sp2026', 'fa2025', 'sp2025', 'fa2024'] as const;
type Semester = typeof SEMESTERS[number];

// Helper function to convert semester codes to human-readable format
function formatGraduationDate(gradDate: string): string {
  const season = gradDate.slice(0, 2);
  const year = gradDate.slice(2);
  const seasonName = season === 'fa' ? 'Fall' : 'Spring';
  return `${seasonName} ${year}`;
}

// Helper function to convert semester codes to human-readable format for semester selector
function formatSemesterCode(semester: string): string {
  const season = semester.slice(0, 2);
  const year = semester.slice(2);
  const seasonName = season === 'fa' ? 'Fall' : 'Spring';
  return `${seasonName} ${year}`;
}

// Helper function to get current semester
function getCurrentSemester(): Semester {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-11
  
  // If we're in the latter half of the year (July onwards), it's Fall semester
  // Otherwise it's Spring semester
  const semester = month >= 6 ? 'fa' : 'sp';
  return `${semester}${year}` as Semester;
}

// Types for statistics
interface StudentStats {
  totalStudents: number;
  studentsByGraduationYear: Record<string, number>;
  averageCoursesPerStudent: number;
  studentsWithConflicts: number;
  totalCreditsEarned: number;
}

interface CourseStats {
  totalCourses: number;
  coursesByDepartment: Record<string, number>;
  averageCreditsPerCourse: number;
  mostPopularCourses: Array<{ course: Course; enrollmentCount: number }>;
  creditHourDistribution: Record<string, number>;
}

interface SemesterStats {
  selectedSemester: Semester;
  totalPlannedEnrollments: number;
  totalActualEnrollments: number;
  totalConflicts: number;
  plannedEnrollmentByCourse: Array<{ course: Course; enrollmentCount: number }>;
  actualEnrollmentByCourse: Array<{ course: Course; enrollmentCount: number }>;
  conflictsByCourse: Array<{ course1: Course; course2: Course; conflictCount: number }>;
  studentsPlanned: number;
  studentsActual: number;
  coursesOffered: number;
  averageCoursesPerStudent: number;
  hasActualEnrollments: boolean;
}

interface OverallStats {
  totalPlannedEnrollments: number;
  totalActualEnrollments: number;
  totalConflicts: number;
  averageConflictsPerStudent: number;
}

export default function StatisticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<Semester>(getCurrentSemester());
  const [activeTab, setActiveTab] = useState<'students' | 'courses' | 'semesters'>('students');
  const [studentStats, setStudentStats] = useState<StudentStats | null>(null);
  const [courseStats, setCourseStats] = useState<CourseStats | null>(null);
  const [semesterStats, setSemesterStats] = useState<SemesterStats | null>(null);
  const [overallStats, setOverallStats] = useState<OverallStats | null>(null);
  const [availableSemesters, setAvailableSemesters] = useState<Semester[]>([]);

  useEffect(() => {
    loadStatistics();
  }, []);

  useEffect(() => {
    loadSemesterStatistics();
  }, [selectedSemester]);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await parseAllCSVFilesFromPublic();
      
      // Calculate available semesters from data
      const semesters = calculateAvailableSemesters(data.planned, data.sections);
      setAvailableSemesters(semesters);
      
      // Update selected semester if current one is not available
      if (!semesters.includes(selectedSemester)) {
        const currentSem = getCurrentSemester();
        if (semesters.includes(currentSem)) {
          setSelectedSemester(currentSem);
        } else {
          setSelectedSemester(semesters[0] || getCurrentSemester());
        }
      }
      
      // Calculate student statistics
      const studentStats = calculateStudentStats(data.students, data.planned, data.courses, data.enrollments, data.sections);
      setStudentStats(studentStats);
      
      // Calculate course statistics
      const courseStats = calculateCourseStats(data.courses, data.planned, data.sections, data.enrollments);
      setCourseStats(courseStats);
      
      // Calculate semester statistics for selected semester
      const semesterStats = calculateSemesterStats(data.planned, data.sections, data.courses, data.enrollments, selectedSemester);
      setSemesterStats(semesterStats);
      
      // Calculate overall statistics
      const allConflicts = findConflicts(data.planned, 'sp2026')
        .concat(findConflicts(data.planned, 'fa2025'))
        .concat(findConflicts(data.planned, 'sp2025'))
        .concat(findConflicts(data.planned, 'fa2024'));
      
      const overallStats = calculateOverallStats(data.students, data.planned, data.enrollments, allConflicts);
      setOverallStats(overallStats);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const loadSemesterStatistics = async () => {
    try {
      const data = await parseAllCSVFilesFromPublic();
      
      // Only recalculate semester statistics for selected semester
      const semesterStats = calculateSemesterStats(data.planned, data.sections, data.courses, data.enrollments, selectedSemester);
      setSemesterStats(semesterStats);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load semester statistics');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Error</div>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={loadStatistics}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/advisor')}
                className="flex items-center gap-2 bg-blue-500 text-white border-blue-500 hover:bg-blue-600 hover:border-blue-600 mt-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Planned Enrollment Statistics</h1>
                <p className="mt-2 text-gray-600 dark:text-gray-300">
                  Comprehensive analytics and insights about students, courses, and academic planning
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Overall Statistics Dashboard */}
        {overallStats && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{overallStats.totalPlannedEnrollments}</div>
                    <div className="text-sm text-gray-600">Planned Enrollments</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{overallStats.totalActualEnrollments}</div>
                    <div className="text-sm text-gray-600">Actual Enrollments</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-600">{overallStats.totalConflicts}</div>
                    <div className="text-sm text-gray-600">Total Conflicts</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Detailed Statistics Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'students' | 'courses' | 'semesters')} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Students
            </TabsTrigger>
            <TabsTrigger value="courses" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Courses
            </TabsTrigger>
            <TabsTrigger value="semesters" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Semesters
            </TabsTrigger>
          </TabsList>

          {/* Student Statistics */}
          <TabsContent value="students" className="mt-6">
            {studentStats && <StudentStatistics stats={studentStats} />}
          </TabsContent>

          {/* Course Statistics */}
          <TabsContent value="courses" className="mt-6">
            {courseStats && <CourseStatistics stats={courseStats} />}
          </TabsContent>

          {/* Semester Statistics */}
          <TabsContent value="semesters" className="mt-6">
            <div className="mb-6">
              <label htmlFor="semester-select" className="block text-sm font-medium text-gray-700 mb-2">
                Select Semester:
              </label>
              <select
                id="semester-select"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value as Semester)}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {availableSemesters.map(sem => (
                  <option key={sem} value={sem}>
                    {formatSemesterCode(sem)}
                  </option>
                ))}
              </select>
            </div>
            {semesterStats && semesterStats.totalPlannedEnrollments === 0 && !semesterStats.hasActualEnrollments ? (
              <NoDataForSemester semester={selectedSemester} />
            ) : (
              semesterStats && <SemesterStatistics stats={semesterStats} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Component for when there's no data for a semester
function NoDataForSemester({ semester }: { semester: Semester }) {
  return (
    <Card>
      <CardContent className="p-8 text-center">
        <div className="text-gray-500 text-lg mb-2">No Data Available</div>
        <p className="text-gray-400">
          No planned or actual enrollments found for {formatSemesterCode(semester)}
        </p>
        <p className="text-sm text-gray-400 mt-2">
          This semester may not have any course offerings or student registrations.
        </p>
      </CardContent>
    </Card>
  );
}

// Student Statistics Component
function StudentStatistics({ stats }: { stats: StudentStats }) {
  // Sort graduation years chronologically
  const graduationYears = Object.keys(stats.studentsByGraduationYear).sort((a, b) => {
    // Parse year and season for proper chronological sorting
    const yearA = parseInt(a.slice(2));
    const seasonA = a.slice(0, 2);
    const yearB = parseInt(b.slice(2));
    const seasonB = b.slice(0, 2);
    
    if (yearA !== yearB) {
      return yearA - yearB;
    }
    // If same year, Spring comes before Fall
    return seasonA === 'sp' ? -1 : 1;
  });
  
  return (
    <div className="grid grid-cols-4 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Total Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600">{stats.totalStudents}</div>
          <p className="text-sm text-gray-600 mt-2">Registered in the system</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Average Courses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">{Math.round(stats.averageCoursesPerStudent)}</div>
          <p className="text-sm text-gray-600 mt-2">Courses per student</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Total Credits Earned
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-600">{stats.totalCreditsEarned}</div>
          <p className="text-sm text-gray-600 mt-2">Credits across all students</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Students with Conflicts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">{stats.studentsWithConflicts}</div>
          <p className="text-sm text-gray-600 mt-2">
            {((stats.studentsWithConflicts / stats.totalStudents) * 100).toFixed(1)}% of all students
          </p>
        </CardContent>
      </Card>

      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Graduation Year Distribution</CardTitle>
          <CardDescription>Number of students by expected graduation year</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full">
            {/* Bar Graph Container */}
            <div className="relative">
              {/* Graph Area */}
              <div className="flex items-end justify-between gap-2 h-80 border-b border-l border-gray-200 dark:border-gray-700 pl-4 pr-2">
                {graduationYears.map((year, index) => {
                  const studentCount = stats.studentsByGraduationYear[year];
                  const maxStudents = Math.max(...Object.values(stats.studentsByGraduationYear));
                  // Calculate bar height in pixels (max 300px for h-80 container)
                  const maxBarHeight = 300;
                  const barHeightPx = Math.max((studentCount / maxStudents) * maxBarHeight, 8);
                  
                  return (
                    <div key={year} className="flex flex-col items-center flex-1 min-w-0">
                      {/* Bar */}
                      <div 
                        className="w-full bg-blue-500 hover:bg-blue-600 transition-colors duration-200 rounded-t-sm relative group cursor-pointer"
                        style={{ height: `${barHeightPx}px` }}
                        title={`${formatGraduationDate(year)}: ${studentCount} students`}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                          {studentCount} students
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Labels Row */}
              <div className="flex justify-between gap-2 mt-4 pl-4 pr-2">
                {graduationYears.map((year, index) => {
                  const studentCount = stats.studentsByGraduationYear[year];
                  return (
                    <div key={year} className="flex flex-col items-center flex-1 min-w-0">
                      <div className="text-xs text-gray-600 dark:text-gray-400 text-center leading-tight">
                        <div className="font-medium">{formatGraduationDate(year)}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {studentCount}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Graph Legend/Summary */}
            <div className="mt-4 flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
              <span>Total Students: {stats.totalStudents}</span>
              <span>Graduation Periods: {graduationYears.length}</span>
              <span>Max Students: {Math.max(...Object.values(stats.studentsByGraduationYear))}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Course Statistics Component
function CourseStatistics({ stats }: { stats: CourseStats }) {
  const departments = Object.keys(stats.coursesByDepartment).sort();
  const topCourses = stats.mostPopularCourses.slice(0, 5);
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Total Courses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600">{stats.totalCourses}</div>
          <p className="text-sm text-gray-600 mt-2">Available courses</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Average Credits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">{stats.averageCreditsPerCourse.toFixed(1)}</div>
          <p className="text-sm text-gray-600 mt-2">Credits per course</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Departments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-600">{departments.length}</div>
          <p className="text-sm text-gray-600 mt-2">Active departments</p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Department Distribution</CardTitle>
          <CardDescription>Number of courses by department</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {departments.map(dept => (
              <div key={dept} className="flex items-center justify-between">
                <span className="text-sm font-medium">{dept}</span>
                <div className="flex items-center gap-2 flex-1 mx-4">
                  <Progress 
                    value={(stats.coursesByDepartment[dept] / stats.totalCourses) * 100} 
                    className="flex-1"
                  />
                  <span className="text-sm text-gray-600 w-12 text-right">
                    {stats.coursesByDepartment[dept]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Most Popular Courses</CardTitle>
          <CardDescription>Top 5 courses by enrollment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topCourses.map((item, index) => (
              <div key={item.course.crsId} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <span className="text-sm font-medium">{item.course.deptCode} {item.course.crsNum}</span>
                </div>
                <Badge variant="secondary">{item.enrollmentCount}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Semester Statistics Component
function SemesterStatistics({ stats }: { stats: SemesterStats }) {
  const topPlannedCourses = stats.plannedEnrollmentByCourse.slice(0, 5);
  const topActualCourses = stats.actualEnrollmentByCourse.slice(0, 5);
  const topConflicts = stats.conflictsByCourse.slice(0, 5);
  
  return (
    <div className="space-y-6">
      {/* Header with semester info */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">{formatSemesterCode(stats.selectedSemester)}</h2>
        <p className="text-gray-600">Semester Statistics and Analysis</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Planned Enrollments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.totalPlannedEnrollments}</div>
            <p className="text-sm text-gray-600 mt-2">Total planned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Actual Enrollments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.totalActualEnrollments}</div>
            <p className="text-sm text-gray-600 mt-2">Completed enrollments</p>
          </CardContent>
        </Card>
      </div>

      {/* Enrollment Comparison - Only show if we have both planned and actual data */}
      {stats.totalPlannedEnrollments > 0 && stats.totalActualEnrollments > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Enrollment Comparison</CardTitle>
            <CardDescription>Planned vs Actual enrollments by course</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPlannedCourses.map((plannedItem, index) => {
                const actualItem = stats.actualEnrollmentByCourse.find(a => a.course.crsId === plannedItem.course.crsId);
                const actualCount = actualItem?.enrollmentCount || 0;
                
                return (
                  <div key={plannedItem.course.crsId} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                      <div>
                        <div className="font-medium">{plannedItem.course.deptCode} {plannedItem.course.crsNum}</div>
                        <div className="text-sm text-gray-600">{plannedItem.course.title}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-600">Planned: {plannedItem.enrollmentCount}</div>
                        <div className="text-sm text-gray-600">Actual: {actualCount}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actual Enrollments - Show when we only have actual data */}
      {stats.totalPlannedEnrollments === 0 && stats.totalActualEnrollments > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Popular Courses</CardTitle>
            <CardDescription>Courses with the highest enrollments in {formatSemesterCode(stats.selectedSemester)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topActualCourses.map((item, index) => (
                <div key={item.course.crsId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                    <div>
                      <div className="font-medium">{item.course.deptCode} {item.course.crsNum}</div>
                      <div className="text-sm text-gray-600">{item.course.title}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={(item.enrollmentCount / Math.max(...stats.actualEnrollmentByCourse.map(c => c.enrollmentCount))) * 100} 
                      className="w-24"
                    />
                    <Badge variant="secondary">{item.enrollmentCount}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conflicts Analysis */}
      {stats.totalConflicts > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Course Conflicts</CardTitle>
            <CardDescription>Conflicting course pairs in {formatSemesterCode(stats.selectedSemester)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topConflicts.map((conflict, index) => (
                <div key={`${conflict.course1.crsId}-${conflict.course2.crsId}`} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{conflict.course1.deptCode} {conflict.course1.crsNum}</Badge>
                      <span className="text-gray-400">↔</span>
                      <Badge variant="outline">{conflict.course2.deptCode} {conflict.course2.crsNum}</Badge>
                    </div>
                  </div>
                  <Badge variant="destructive">{conflict.conflictCount} students</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Enrollment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Planned Enrollments:</span>
                <span className="font-medium">{stats.totalPlannedEnrollments}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Actual Enrollments:</span>
                <span className="font-medium">{stats.totalActualEnrollments}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Students Planned:</span>
                <span className="font-medium">{stats.studentsPlanned}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Students Actual:</span>
                <span className="font-medium">{stats.studentsActual}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Courses Offered:</span>
                <span className="font-medium">{stats.coursesOffered}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Conflicts:</span>
                <span className="font-medium text-red-600">{stats.totalConflicts}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Avg Courses/Student:</span>
                <span className="font-medium">{Math.round(stats.averageCoursesPerStudent)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper functions for calculating statistics
function calculateStudentStats(students: Student[], planned: Planned[], courses: Course[], enrollments: Enrollment[], sections: Section[]): StudentStats {
  const totalStudents = students.length;
  
  // Group students by graduation year
  const studentsByGraduationYear: Record<string, number> = {};
  students.forEach(student => {
    const year = student.expGradDate;
    studentsByGraduationYear[year] = (studentsByGraduationYear[year] || 0) + 1;
  });
  
  // Calculate average courses per student
  const totalPlannedCourses = planned.length;
  const averageCoursesPerStudent = totalStudents > 0 ? totalPlannedCourses / totalStudents : 0;
  
  // Calculate students with conflicts (simplified - students who have planned courses)
  const studentsWithConflicts = new Set(planned.map(p => p.stdId)).size;
  
  // Calculate total credits earned from actual enrollments
  const sectionToCourseMap: Record<string, string> = {};
  sections.forEach(section => {
    const course = courses.find(c => c.deptCode === section.deptCode && c.crsNum === section.crsNum);
    if (course) {
      sectionToCourseMap[section.secId] = course.crsId;
    }
  });
  
  const totalCreditsEarned = enrollments.reduce((totalCredits, enrollment) => {
    const courseId = sectionToCourseMap[enrollment.secId];
    if (courseId) {
      const course = courses.find(c => c.crsId === courseId);
      if (course) {
        return totalCredits + course.maxHours;
      }
    }
    return totalCredits;
  }, 0);
  
  return {
    totalStudents,
    studentsByGraduationYear,
    averageCoursesPerStudent,
    studentsWithConflicts,
    totalCreditsEarned
  };
}

function calculateCourseStats(courses: Course[], planned: Planned[], sections: Section[], enrollments: Enrollment[]): CourseStats {
  const totalCourses = courses.length;
  
  // Group courses by department
  const coursesByDepartment: Record<string, number> = {};
  courses.forEach(course => {
    coursesByDepartment[course.deptCode] = (coursesByDepartment[course.deptCode] || 0) + 1;
  });
  
  // Calculate average credits per course
  const totalCredits = courses.reduce((sum, course) => sum + course.minHours, 0);
  const averageCreditsPerCourse = totalCourses > 0 ? totalCredits / totalCourses : 0;
  
  // Find most popular courses based on actual enrollments
  const sectionToCourseMap: Record<string, string> = {};
  sections.forEach(section => {
    const course = courses.find(c => c.deptCode === section.deptCode && c.crsNum === section.crsNum);
    if (course) {
      sectionToCourseMap[section.secId] = course.crsId;
    }
  });
  
  const courseEnrollmentCount: Record<string, number> = {};
  enrollments.forEach(enrollment => {
    const courseId = sectionToCourseMap[enrollment.secId];
    if (courseId) {
      courseEnrollmentCount[courseId] = (courseEnrollmentCount[courseId] || 0) + 1;
    }
  });
  
  const mostPopularCourses = courses
    .map(course => ({
      course,
      enrollmentCount: courseEnrollmentCount[course.crsId] || 0
    }))
    .sort((a, b) => b.enrollmentCount - a.enrollmentCount);
  
  // Credit hour distribution
  const creditHourDistribution: Record<string, number> = {};
  courses.forEach(course => {
    const credits = course.minHours.toString();
    creditHourDistribution[credits] = (creditHourDistribution[credits] || 0) + 1;
  });
  
  return {
    totalCourses,
    coursesByDepartment,
    averageCreditsPerCourse,
    mostPopularCourses,
    creditHourDistribution
  };
}

function calculateSemesterStats(planned: Planned[], sections: Section[], courses: Course[], enrollments: Enrollment[], selectedSemester: Semester): SemesterStats {
  // Filter data for selected semester
  const semesterPlanned = planned.filter(p => p.sem === selectedSemester);
  const semesterSections = sections.filter(s => s.sem === selectedSemester);
  
  // Get actual enrollments for this semester by matching section IDs
  const semesterSectionIds = new Set(semesterSections.map(s => s.secId));
  const semesterActualEnrollments = enrollments.filter(e => semesterSectionIds.has(e.secId));
  
  // Calculate basic metrics
  const totalPlannedEnrollments = semesterPlanned.length;
  const totalActualEnrollments = semesterActualEnrollments.length;
  const studentsPlanned = new Set(semesterPlanned.map(p => p.stdId)).size;
  const studentsActual = new Set(semesterActualEnrollments.map(e => e.stdId)).size;
  
  // Calculate courses offered - include both planned and actual courses
  const plannedCourseIds = new Set(semesterPlanned.map(p => p.crsId));
  const actualCourseIds = new Set();
  
  // Map actual enrollments to course IDs
  const sectionToCourseMap: Record<string, string> = {};
  semesterSections.forEach(section => {
    const course = courses.find(c => c.deptCode === section.deptCode && c.crsNum === section.crsNum);
    if (course) {
      sectionToCourseMap[section.secId] = course.crsId;
    }
  });
  
  semesterActualEnrollments.forEach(enrollment => {
    const courseId = sectionToCourseMap[enrollment.secId];
    if (courseId) {
      actualCourseIds.add(courseId);
    }
  });
  
  const coursesOffered = new Set([...plannedCourseIds, ...actualCourseIds]).size;
  const averageCoursesPerStudent = studentsPlanned > 0 ? totalPlannedEnrollments / studentsPlanned : 
                                  studentsActual > 0 ? totalActualEnrollments / studentsActual : 0;
  
  // Calculate conflicts for this semester
  const conflicts = findConflicts(planned, selectedSemester);
  const totalConflicts = conflicts.length;
  
  // Planned enrollment by course
  const plannedCourseEnrollmentCount: Record<string, number> = {};
  semesterPlanned.forEach(p => {
    plannedCourseEnrollmentCount[p.crsId] = (plannedCourseEnrollmentCount[p.crsId] || 0) + 1;
  });
  
  const plannedEnrollmentByCourse = courses
    .filter(course => plannedCourseEnrollmentCount[course.crsId] > 0)
    .map(course => ({
      course,
      enrollmentCount: plannedCourseEnrollmentCount[course.crsId]
    }))
    .sort((a, b) => b.enrollmentCount - a.enrollmentCount);
  
  // Actual enrollment by course
  const actualCourseEnrollmentCount: Record<string, number> = {};
  semesterActualEnrollments.forEach(enrollment => {
    const courseId = sectionToCourseMap[enrollment.secId];
    if (courseId) {
      actualCourseEnrollmentCount[courseId] = (actualCourseEnrollmentCount[courseId] || 0) + 1;
    }
  });
  
  const actualEnrollmentByCourse = courses
    .filter(course => actualCourseEnrollmentCount[course.crsId] > 0)
    .map(course => ({
      course,
      enrollmentCount: actualCourseEnrollmentCount[course.crsId]
    }))
    .sort((a, b) => b.enrollmentCount - a.enrollmentCount);
  
  // Conflicts by course pairs
  const conflictsByCourse = conflicts.map(conflict => {
    const course1 = courses.find(c => c.crsId === conflict.crsId1);
    const course2 = courses.find(c => c.crsId === conflict.crsId2);
    return {
      course1: course1!,
      course2: course2!,
      conflictCount: conflict.stdIds.length
    };
  }).sort((a, b) => b.conflictCount - a.conflictCount);
  
  return {
    selectedSemester,
    totalPlannedEnrollments,
    totalActualEnrollments,
    totalConflicts,
    plannedEnrollmentByCourse,
    actualEnrollmentByCourse,
    conflictsByCourse,
    studentsPlanned,
    studentsActual,
    coursesOffered,
    averageCoursesPerStudent,
    hasActualEnrollments: totalActualEnrollments > 0
  };
}

function calculateOverallStats(students: Student[], planned: Planned[], enrollments: Enrollment[], conflicts: conflict[]): OverallStats {
  const totalPlannedEnrollments = planned.length;
  const totalActualEnrollments = enrollments.length;
  const totalConflicts = conflicts.length;
  
  const averageConflictsPerStudent = students.length > 0 ? totalConflicts / students.length : 0;
  
  return {
    totalPlannedEnrollments,
    totalActualEnrollments,
    totalConflicts,
    averageConflictsPerStudent
  };
}

function calculateAvailableSemesters(planned: Planned[], sections: Section[]): Semester[] {
  // Get unique semesters from both planned enrollments and sections
  const semesterSet = new Set<string>();
  
  // Add semesters from planned enrollments
  planned.forEach(plan => semesterSet.add(plan.sem));
  
  // Add semesters from sections
  sections.forEach(section => semesterSet.add(section.sem));
  
  // Convert to array and sort chronologically
  const semesters = Array.from(semesterSet)
    .filter((sem): sem is Semester => SEMESTERS.includes(sem as Semester))
    .sort((a, b) => {
      // Extract year and semester (fa/sp) from strings
      const [semA, yearA] = [a.slice(0, 2), parseInt(a.slice(2))];
      const [semB, yearB] = [b.slice(0, 2), parseInt(b.slice(2))];
      
      // Compare years first
      if (yearA !== yearB) return yearB - yearA; // Most recent first
      
      // If same year, fall comes before spring
      return semA === 'fa' ? -1 : 1;
    });
  
  return semesters;
}