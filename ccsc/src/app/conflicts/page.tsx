'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { conflict, Course, Student, ConflictScore, Planned } from '../Data/interfaces';
import React from 'react';
import { parseAllCSVFilesFromPublic } from '../Data/csvParser';
import { findConflicts, findConflictsWithScoring } from '../Data/conflictReport';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface ConflictsMatrixProps {
  conflicts: conflict[];
  conflictsWithScores: ConflictScore[];
  courses: Course[];
  students: Student[];
  getCourseInfo: (crsId: string) => Course | undefined;
  getStudentInfo: (stdId: string) => Student | undefined;
}

// Helper functions for conflict data processing
const getUniqueCoursesFromConflicts = (conflicts: conflict[], getCourseInfo: (crsId: string) => Course | undefined) => {
  const allCourseIds = new Set<string>();
  conflicts.forEach(conflict => {
    allCourseIds.add(conflict.crsId1);
    allCourseIds.add(conflict.crsId2);
  });
  return Array.from(allCourseIds).map(crsId => getCourseInfo(crsId)).filter(Boolean) as Course[];
};

const createConflictMaps = (conflicts: conflict[], conflictsWithScores: ConflictScore[]) => {
  const conflictMap = new Map<string, Map<string, string[]>>();
  const conflictScoreMap = new Map<string, Map<string, ConflictScore>>();
  
  conflicts.forEach(conflict => {
    [conflict.crsId1, conflict.crsId2].forEach(crsId => {
      if (!conflictMap.has(crsId)) {
        conflictMap.set(crsId, new Map());
      }
    });
    
    conflictMap.get(conflict.crsId1)!.set(conflict.crsId2, conflict.stdIds);
    conflictMap.get(conflict.crsId2)!.set(conflict.crsId1, conflict.stdIds);
  });

  conflictsWithScores.forEach(conflictScore => {
    [conflictScore.crsId1, conflictScore.crsId2].forEach(crsId => {
      if (!conflictScoreMap.has(crsId)) {
        conflictScoreMap.set(crsId, new Map());
      }
    });
    
    conflictScoreMap.get(conflictScore.crsId1)!.set(conflictScore.crsId2, conflictScore);
    conflictScoreMap.get(conflictScore.crsId2)!.set(conflictScore.crsId1, conflictScore);
  });

  return { conflictMap, conflictScoreMap };
};

function ConflictsMatrix({ conflicts, conflictsWithScores, courses, students, getCourseInfo, getStudentInfo }: ConflictsMatrixProps) {
  const courseList = getUniqueCoursesFromConflicts(conflicts, getCourseInfo);
  const { conflictMap, conflictScoreMap } = createConflictMaps(conflicts, conflictsWithScores);

  return (
    <div className="w-full relative">
      <table className="w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-20">
              Course
            </th>
            {courseList.map(course => (
              <th key={course.crsId} className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {course.deptCode} {course.crsNum}
              </th>
            ))}
          </tr>
        </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              {courseList.slice().reverse().map((rowCourse, rowIndex) => (
            <tr key={rowCourse.crsId} className={rowIndex % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
              <td className="px-4 py-4 text-center w-20">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {rowCourse.deptCode} {rowCourse.crsNum}
                </div>
              </td>
              {courseList.map((colCourse, colIndex) => {
                const isSameCourse = rowCourse.crsId === colCourse.crsId;
                const conflictData = conflictMap.get(rowCourse.crsId)?.get(colCourse.crsId);
                const conflictScore = conflictScoreMap.get(rowCourse.crsId)?.get(colCourse.crsId);
                const hasConflict = conflictData && conflictData.length > 0;
                
                return (
                  <td key={colCourse.crsId} className="px-4 py-4 text-center">
                    {isSameCourse ? (
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
                        <span className="text-gray-400 dark:text-gray-500 text-xs">—</span>
                      </div>
                    ) : hasConflict ? (
                      <div className="group relative">
                        <div className={`w-8 h-8 rounded flex items-center justify-center cursor-pointer transition-colors ${
                          conflictScore ? 
                            (conflictScore.totalScore >= 2 ? 'bg-red-200 hover:bg-red-300' : 
                             conflictScore.totalScore >= 1 ? 'bg-orange-200 hover:bg-orange-300' : 
                             'bg-yellow-200 hover:bg-yellow-300') : 
                          'bg-red-100 hover:bg-red-200'
                        }`}>
                          <span className={`font-semibold text-sm ${
                            conflictScore ? 
                              (conflictScore.totalScore >= 2 ? 'text-red-700' : 
                               conflictScore.totalScore >= 1 ? 'text-orange-700' : 
                               'text-yellow-700') : 
                              'text-red-600'
                          }`}>
                            {conflictScore ? conflictScore.totalScore.toFixed(1) : conflictData!.length}
                          </span>
                        </div>
                        
                        {/* Enhanced Tooltip with scoring details */}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-4 py-3 bg-gray-900 dark:bg-gray-700 text-white dark:text-gray-100 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 min-w-[300px] shadow-lg">
                          <div className="text-center">
                            <div className="font-semibold mb-2 text-base">
                              {conflictScore ? `Conflict Score: ${conflictScore.totalScore}` : `${conflictData!.length} students affected`}
                            </div>
                            <div className="text-gray-300 dark:text-gray-400 text-sm mb-3">
                              {rowCourse.deptCode} {rowCourse.crsNum} ↔ {colCourse.deptCode} {colCourse.crsNum}
                            </div>
                            
                            {conflictScore && (
                              <div className="mb-3 space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-gray-300 dark:text-gray-400">Overlap:</span>
                                  <span className="text-blue-300 dark:text-blue-400">{conflictScore.overlapScore}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-300 dark:text-gray-400">Rarity:</span>
                                  <span className="text-purple-300 dark:text-purple-400">{conflictScore.rarityScore}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-300 dark:text-gray-400">Seniority:</span>
                                  <span className="text-green-300 dark:text-green-400">{conflictScore.seniorityScore}</span>
                                </div>
                              </div>
                            )}
                            
                            <div className="text-xs text-gray-300 mb-2">
                              {conflictScore ? conflictScore.explanations.summary : `${conflictData!.length} students plan to take both courses`}
                            </div>
                            
                            <div className="mt-2 max-h-32 overflow-y-auto">
                              {conflictData!.slice(0, 5).map((stdId, index) => {
                                const student = getStudentInfo(stdId);
                                return (
                                  <div key={`${rowCourse.crsId}-${colCourse.crsId}-${stdId}-${index}`} className="text-xs py-1">
                                    {student ? (
                                      <div>
                                        <div className="font-medium">{student.name}</div>
                                        <div className="text-gray-300">ID: {stdId}</div>
                                      </div>
                                    ) : (
                                      <div className="text-gray-300">ID: {stdId}</div>
                                    )}
                                  </div>
                                );
                              })}
                              {conflictData!.length > 5 && (
                                <div className="text-xs text-gray-400 py-1">
                                  +{conflictData!.length - 5} more...
                                </div>
                              )}
                            </div>
                          </div>
                          {/* Arrow pointing up */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-gray-900"></div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center">
                        <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Legend */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-200 dark:bg-red-900 rounded flex items-center justify-center">
              <span className="text-red-700 dark:text-red-400 text-xs font-semibold">2+</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">High severity (2+ score)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-200 dark:bg-orange-900 rounded flex items-center justify-center">
              <span className="text-orange-700 dark:text-orange-400 text-xs font-semibold">1-2</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">Medium severity (1-2 score)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-200 dark:bg-yellow-900 rounded flex items-center justify-center">
              <span className="text-yellow-700 dark:text-yellow-400 text-xs font-semibold">0.5-1</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">Low severity (0.5-1 score)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center">
              <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">No conflicts</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
              <span className="text-gray-400 dark:text-gray-500 text-xs">—</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">Same course</span>
          </div>
        </div>
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          <p><strong>Scoring:</strong> Overlap (×0.5) + Rarity (×0.4) + Seniority (×0.5) | Hover for details</p>
        </div>
      </div>
    </div>
  );
}


// Get current semester based on date
const getCurrentSemester = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-11
  
  // If we're in the latter half of the year (July onwards), it's Fall semester
  // Otherwise it's Spring semester
  const semester = month >= 6 ? 'fa' : 'sp';
  return `${semester}${year}`;
};

export default function ConflictsPage() {
  const router = useRouter();
  const [conflicts, setConflicts] = useState<conflict[]>([]);
  const [conflictsWithScores, setConflictsWithScores] = useState<ConflictScore[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [planned, setPlanned] = useState<Planned[]>([]);
  // Initialize selected semester
  const [selectedSemester, setSelectedSemester] = useState(getCurrentSemester);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalStudentsAffected, setTotalStudentsAffected] = useState(0);
  const [viewMode, setViewMode] = useState<'matrix' | 'list' | 'planned'>('matrix');

  // Get available semesters from planned data
  const semesters = React.useMemo(() => {
    const semesterSet = new Set<string>();
    planned.forEach(plan => semesterSet.add(plan.sem));
    
    // Convert to array and sort chronologically
    return Array.from(semesterSet)
      .sort((a, b) => {
        // Extract year and semester (fa/sp) from strings
        const [semA, yearA] = [a.slice(0, 2), parseInt(a.slice(2))];
        const [semB, yearB] = [b.slice(0, 2), parseInt(b.slice(2))];
        
        // Compare years first
        if (yearA !== yearB) return yearA - yearB;
        
        // If same year, spring comes before fall
        return semA === 'sp' ? -1 : 1;
      });
  }, [planned]);

  // Flag to track if we've set the initial semester
  const [initialSemesterSet, setInitialSemesterSet] = useState(false);

  // Effect to set the initial semester once we have the planned data
  useEffect(() => {
    if (planned.length > 0 && !initialSemesterSet) {
      const currentSem = getCurrentSemester();
      const availableSemesters = Array.from(new Set(planned.map(p => p.sem)))
        .sort((a, b) => {
          const [semA, yearA] = [a.slice(0, 2), parseInt(a.slice(2))];
          const [semB, yearB] = [b.slice(0, 2), parseInt(b.slice(2))];
          if (yearA !== yearB) return yearA - yearB;
          return semA === 'sp' ? -1 : 1;
        });

      // If current semester has data, use it
      if (availableSemesters.includes(currentSem)) {
        setSelectedSemester(currentSem);
      } else {
        // Find the closest future semester
        const [currentSemType, currentYear] = [currentSem.slice(0, 2), parseInt(currentSem.slice(2))];
        const futureSemesters = availableSemesters.filter(sem => {
          const [semType, year] = [sem.slice(0, 2), parseInt(sem.slice(2))];
          return year > currentYear || (year === currentYear && semType > currentSemType);
        });
        
        if (futureSemesters.length > 0) {
          setSelectedSemester(futureSemesters[0]); // First future semester
        } else {
          setSelectedSemester(availableSemesters[availableSemesters.length - 1]); // Latest available semester
        }
      }
      setInitialSemesterSet(true);
    }
  }, [planned, initialSemesterSet]);

  useEffect(() => {
    loadData();
  }, [selectedSemester]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Parse CSV data directly
      const data = await parseAllCSVFilesFromPublic();
      
      // Find conflicts for the specified semester
      const conflicts = findConflicts(data.planned, selectedSemester);
      
      // Find conflicts with scoring
      const conflictsWithScores = findConflictsWithScoring(
        data.planned,
        data.courses,
        data.students,
        data.sections,
        selectedSemester
      );
      
      // Calculate statistics
      const totalConflicts = conflicts.length;
      
      // Get unique students affected (avoid double counting)
      const allAffectedStudentIds = new Set<string>();
      conflicts.forEach(conflict => {
        conflict.stdIds.forEach(stdId => allAffectedStudentIds.add(stdId));
      });
      const totalStudentsAffected = allAffectedStudentIds.size;
      
      setConflicts(conflicts);
      setConflictsWithScores(conflictsWithScores);
      setCourses(data.courses);
      setStudents(data.students);
      setSections(data.sections);
      setPlanned(data.planned);
      setTotalStudentsAffected(totalStudentsAffected);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const getCourseInfo = (crsId: string) => {
    return courses.find(c => c.crsId === crsId);
  };

  const getStudentInfo = (stdId: string) => {
    return students.find(s => s.stdId === stdId);
  };

  const getConflictingStudentsCount = (conflict: conflict) => {
    return conflict.stdIds.length;
  };

// Reusable components
interface SearchFilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedDepartment: string;
  setSelectedDepartment: (dept: string) => void;
  sortOrder: string;
  setSortOrder: (order: string) => void;
  departments: string[];
  sortOptions: { value: string; label: string }[];
  searchPlaceholder?: string;
  conflictFilter?: string;
  setConflictFilter?: (filter: string) => void;
  conflictOptions?: { value: string; label: string }[];
}

function SearchFilterBar({
  searchQuery,
  setSearchQuery,
  selectedDepartment,
  setSelectedDepartment,
  sortOrder,
  setSortOrder,
  departments,
  sortOptions,
  searchPlaceholder = "Search...",
  conflictFilter,
  setConflictFilter,
  conflictOptions
}: SearchFilterBarProps) {
  const hasConflictFilter = conflictFilter !== undefined && setConflictFilter !== undefined && conflictOptions !== undefined;
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <div className={`grid grid-cols-1 ${hasConflictFilter ? 'md:grid-cols-6' : 'md:grid-cols-5'} gap-4`}>
        <div className={hasConflictFilter ? 'md:col-span-3' : 'md:col-span-3'}>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Search
          </label>
          <input
            type="text"
            id="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div className="md:col-span-1">
          <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Department
          </label>
          <select
            id="department"
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            {departments.map(dept => (
              <option key={dept} value={dept}>
                {dept === 'all' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>

        {hasConflictFilter && (
          <div className="md:col-span-1">
            <label htmlFor="conflict" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Conflict Status
            </label>
            <select
              id="conflict"
              value={conflictFilter}
              onChange={(e) => setConflictFilter!(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {conflictOptions!.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="md:col-span-1">
          <label htmlFor="sort" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Sort By
          </label>
          <select
            id="sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

interface StudentCardProps {
  student: Student | undefined;
  stdId: string;
}

function StudentCard({ student, stdId }: StudentCardProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded text-sm">
      <div className="font-medium text-gray-900 dark:text-white">{student?.name || 'Unknown'}</div>
      <div className="text-gray-500 dark:text-gray-400 text-xs">ID: {stdId}</div>
      {student?.expGradDate && (
        <div className="text-gray-500 dark:text-gray-400 text-xs">Grad: {student.expGradDate}</div>
      )}
    </div>
  );
}

interface CourseCardProps {
  course: Course;
  studentCount: number;
  children: React.ReactNode;
}

function CourseCard({ course, studentCount, children }: CourseCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {course.deptCode} {course.crsNum}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {course.title}
          </p>
        </div>
        <div className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
          {studentCount} Students
        </div>
      </div>
      {children}
    </div>
  );
}

// Detailed Conflicts List Component
// PlannedClassList component to display courses and their planned students
type SortOrder = 'dept-asc' | 'dept-desc' | 'students-asc' | 'students-desc';

function PlannedClassList({ courses, students, planned, selectedSemester, conflicts, getCourseInfo, getStudentInfo }: {
  courses: Course[];
  students: Student[];
  planned: Planned[];
  selectedSemester: string;
  conflicts: conflict[];
  getCourseInfo: (crsId: string) => Course | undefined;
  getStudentInfo: (stdId: string) => Student | undefined;
}) {
  // Group planned courses by course ID for the selected semester
  // State for search and filters
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedDepartment, setSelectedDepartment] = React.useState<string>('all');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('dept-asc');
  const [conflictFilter, setConflictFilter] = React.useState<'all' | 'conflicting' | 'non-conflicting'>('all');

  // Get unique departments from courses
  const departments = React.useMemo(() => {
    const depts = new Set<string>();
    courses.forEach(course => depts.add(course.deptCode));
    return ['all', ...Array.from(depts).sort()];
  }, [courses]);

  // Create set of conflicting course IDs for efficient lookup
  const conflictingCourseIds = React.useMemo(() => {
    const conflictingIds = new Set<string>();
    conflicts.forEach(conflict => {
      conflictingIds.add(conflict.crsId1);
      conflictingIds.add(conflict.crsId2);
    });
    return conflictingIds;
  }, [conflicts]);

  const plannedByCourse = React.useMemo(() => {
    const coursePlans = new Map<string, Set<string>>();
    
    // Initialize with all courses (even those with no students)
    courses.forEach(course => {
      coursePlans.set(course.crsId, new Set());
    });
    
    // Add planned students to their respective courses
    planned.forEach(plan => {
      if (plan.sem === selectedSemester) {
        const students = coursePlans.get(plan.crsId) || new Set();
        students.add(plan.stdId);
        coursePlans.set(plan.crsId, students);
      }
    });
    
    // Convert the Map<string, Set<string>> to Map<string, string[]> and sort student IDs
    const sortedCoursePlans = new Map<string, string[]>();
    coursePlans.forEach((studentSet, crsId) => {
      sortedCoursePlans.set(crsId, Array.from(studentSet).sort());
    });
    
    return sortedCoursePlans;
  }, [courses, planned, selectedSemester]);

  // Sort courses by department code and course number
  const sortedEntries = Array.from(plannedByCourse.entries())
    .sort(([crsId1], [crsId2]) => {
      const course1 = getCourseInfo(crsId1);
      const course2 = getCourseInfo(crsId2);
      if (!course1 || !course2) return 0;
      
      // First sort by department code
      const deptCompare = course1.deptCode.localeCompare(course2.deptCode);
      if (deptCompare !== 0) return deptCompare;
      
      // Then sort by course number
      return course1.crsNum.localeCompare(course2.crsNum);
    });

  // Filter and sort entries
  const filteredAndSortedEntries = React.useMemo(() => {
    return sortedEntries
      .filter(([crsId]) => {
        const course = getCourseInfo(crsId);
        if (!course) return false;

        // Department filter
        if (selectedDepartment !== 'all' && course.deptCode !== selectedDepartment) {
          return false;
        }

        // Conflict status filter
        if (conflictFilter === 'conflicting' && !conflictingCourseIds.has(crsId)) {
          return false;
        }
        if (conflictFilter === 'non-conflicting' && conflictingCourseIds.has(crsId)) {
          return false;
        }

        // Search filter
        const searchLower = searchQuery.toLowerCase();
        if (searchLower) {
          const courseMatches = `${course.deptCode} ${course.crsNum} ${course.title}`.toLowerCase().includes(searchLower);
          const studentMatches = Array.from(plannedByCourse.get(crsId) || []).some(stdId => {
            const student = getStudentInfo(stdId);
            return student?.name.toLowerCase().includes(searchLower) || stdId.toLowerCase().includes(searchLower);
          });
          return courseMatches || studentMatches;
        }

        return true;
      })
      .sort(([crsId1, students1], [crsId2, students2]) => {
        const course1 = getCourseInfo(crsId1);
        const course2 = getCourseInfo(crsId2);
        if (!course1 || !course2) return 0;

        switch (sortOrder) {
          case 'dept-asc':
            return `${course1.deptCode} ${course1.crsNum}`.localeCompare(`${course2.deptCode} ${course2.crsNum}`);
          case 'dept-desc':
            return `${course2.deptCode} ${course2.crsNum}`.localeCompare(`${course1.deptCode} ${course1.crsNum}`);
          case 'students-asc':
            return students1.length - students2.length;
          case 'students-desc':
            return students2.length - students1.length;
          default:
            return 0;
        }
      });
  }, [sortedEntries, selectedDepartment, searchQuery, sortOrder, conflictFilter, conflictingCourseIds, plannedByCourse, getCourseInfo, getStudentInfo]);

  const sortOptions = [
    { value: 'dept-asc', label: 'Dept Code (A-Z)' },
    { value: 'dept-desc', label: 'Dept Code (Z-A)' },
    { value: 'students-asc', label: 'Student Count (Low-High)' },
    { value: 'students-desc', label: 'Student Count (High-Low)' }
  ];

  const conflictOptions = [
    { value: 'all', label: 'All Courses' },
    { value: 'conflicting', label: 'Conflicting Courses' },
    { value: 'non-conflicting', label: 'Non-Conflicting Courses' }
  ];

  return (
    <div className="space-y-4">
      <SearchFilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedDepartment={selectedDepartment}
        setSelectedDepartment={setSelectedDepartment}
        sortOrder={sortOrder}
        setSortOrder={(value) => setSortOrder(value as SortOrder)}
        departments={departments}
        sortOptions={sortOptions}
        searchPlaceholder="Search by course code, title, or student name..."
        conflictFilter={conflictFilter}
        setConflictFilter={(value) => setConflictFilter(value as 'all' | 'conflicting' | 'non-conflicting')}
        conflictOptions={conflictOptions}
      />

      {/* Results Count */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Showing {filteredAndSortedEntries.length} of {sortedEntries.length} courses
        {conflictFilter === 'conflicting' && (
          <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
            (Conflicting only)
          </span>
        )}
        {conflictFilter === 'non-conflicting' && (
          <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
            (Non-conflicting only)
          </span>
        )}
      </div>

      {/* Course List */}
      {filteredAndSortedEntries.map(([crsId, studentIds]) => {
        const course = getCourseInfo(crsId);
        if (!course) return null;

        const hasConflict = conflictingCourseIds.has(crsId);
        
        return (
          <div key={crsId} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {course.deptCode} {course.crsNum}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {course.title}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {hasConflict && (
                  <div className="px-3 py-1 rounded-full text-sm font-semibold bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                    Has Conflicts
                  </div>
                )}
                <div className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                  {studentIds.length} Students
                </div>
              </div>
            </div>
            {studentIds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {studentIds
                  .sort((a, b) => {
                    const studentA = getStudentInfo(a);
                    const studentB = getStudentInfo(b);
                    return (studentA?.name || '').localeCompare(studentB?.name || '');
                  })
                  .map((stdId) => (
                    <StudentCard
                      key={stdId}
                      student={getStudentInfo(stdId)}
                      stdId={stdId}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                No students planned for this course
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

type ConflictSortOrder = 'score-desc' | 'score-asc' | 'students-desc' | 'students-asc';

interface ConflictScoreCardProps {
  title: string;
  score: number;
  explanation: string;
  colorClass: string;
}

function ConflictScoreCard({ title, score, explanation, colorClass }: ConflictScoreCardProps) {
  return (
    <div className={`${colorClass} p-3 rounded`}>
      <div className={`text-sm font-medium ${colorClass.includes('blue') ? 'text-blue-800 dark:text-blue-200' : 
        colorClass.includes('purple') ? 'text-purple-800 dark:text-purple-200' : 
        'text-green-800 dark:text-green-200'}`}>{title}</div>
      <div className={`text-lg font-bold ${colorClass.includes('blue') ? 'text-blue-900 dark:text-blue-100' :
        colorClass.includes('purple') ? 'text-purple-900 dark:text-purple-100' :
        'text-green-900 dark:text-green-100'}`}>{score}</div>
      <div className={`text-xs ${colorClass.includes('blue') ? 'text-blue-600 dark:text-blue-300' :
        colorClass.includes('purple') ? 'text-purple-600 dark:text-purple-300' :
        'text-green-600 dark:text-green-300'}`}>{explanation}</div>
    </div>
  );
}

function ConflictsList() {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedDepartment, setSelectedDepartment] = React.useState<string>('all');
    const [sortOrder, setSortOrder] = React.useState<ConflictSortOrder>('score-desc');

    // Get unique departments from conflicts
    const departments = React.useMemo(() => {
      const depts = new Set<string>();
      conflictsWithScores.forEach(conflict => {
        const course1 = getCourseInfo(conflict.crsId1);
        const course2 = getCourseInfo(conflict.crsId2);
        if (course1) depts.add(course1.deptCode);
        if (course2) depts.add(course2.deptCode);
      });
      return ['all', ...Array.from(depts).sort()];
    }, [conflictsWithScores, getCourseInfo]);

    const sortOptions = [
      { value: 'score-desc', label: 'Conflict Score (High-Low)' },
      { value: 'score-asc', label: 'Conflict Score (Low-High)' },
      { value: 'students-desc', label: 'Students Affected (High-Low)' },
      { value: 'students-asc', label: 'Students Affected (Low-High)' }
    ];

    // Filter and sort conflicts
    const filteredAndSortedConflicts = React.useMemo(() => {
      return conflictsWithScores
        .filter(conflict => {
          const course1 = getCourseInfo(conflict.crsId1);
          const course2 = getCourseInfo(conflict.crsId2);
          if (!course1 || !course2) return false;

          // Department filter
          if (selectedDepartment !== 'all' && 
              course1.deptCode !== selectedDepartment && 
              course2.deptCode !== selectedDepartment) {
            return false;
          }

          // Search filter
          const searchLower = searchQuery.toLowerCase();
          if (searchLower) {
            // Course info matches
            const course1Info = `${course1.deptCode} ${course1.crsNum} ${course1.title}`.toLowerCase();
            const course2Info = `${course2.deptCode} ${course2.crsNum} ${course2.title}`.toLowerCase();
            const courseMatches = course1Info.includes(searchLower) || course2Info.includes(searchLower);

            // Student matches
            const studentMatches = conflict.conflictingStudentIds.some(stdId => {
              const student = getStudentInfo(stdId);
              return student?.name.toLowerCase().includes(searchLower) || 
                     stdId.toLowerCase().includes(searchLower);
            });

            return courseMatches || studentMatches;
          }

          return true;
        })
        .sort((a, b) => {
          switch (sortOrder) {
            case 'score-desc':
              return b.totalScore - a.totalScore;
            case 'score-asc':
              return a.totalScore - b.totalScore;
            case 'students-desc':
              return b.conflictingStudentIds.length - a.conflictingStudentIds.length;
            case 'students-asc':
              return a.conflictingStudentIds.length - b.conflictingStudentIds.length;
            default:
              return 0;
          }
        });
    }, [conflictsWithScores, selectedDepartment, searchQuery, sortOrder, getCourseInfo, getStudentInfo]);

    return (
      <div className="space-y-4">
        <SearchFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedDepartment={selectedDepartment}
          setSelectedDepartment={setSelectedDepartment}
          sortOrder={sortOrder}
          setSortOrder={(value) => setSortOrder(value as ConflictSortOrder)}
          departments={departments}
          sortOptions={sortOptions}
          searchPlaceholder="Search by course code, title, or student name..."
        />

        {/* Results Count */}
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredAndSortedConflicts.length} of {conflictsWithScores.length} unique conflicts
          {conflictsWithScores.length !== conflictsWithScores.length && (
            <span className="ml-1">
              (filtered from {conflictsWithScores.length} total conflicts including duplicates)
            </span>
          )}
        </div>

        {/* Conflict List */}
        {filteredAndSortedConflicts.map((conflict) => {
          const course1 = getCourseInfo(conflict.crsId1);
          const course2 = getCourseInfo(conflict.crsId2);
          if (!course1 || !course2) return null;
          
          return (
            <div key={`${conflict.crsId1}-${conflict.crsId2}`} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {course1.deptCode} {course1.crsNum} ↔ {course2.deptCode} {course2.crsNum}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {course1.title} ↔ {course2.title}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  conflict.totalScore >= 2 ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200' :
                  conflict.totalScore >= 1 ? 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200' :
                  'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                }`}>
                  Score: {conflict.totalScore}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <ConflictScoreCard
                  title="Overlap"
                  score={conflict.overlapScore}
                  explanation={conflict.explanations.overlap}
                  colorClass="bg-blue-50 dark:bg-blue-900/20"
                />
                <ConflictScoreCard
                  title="Rarity"
                  score={conflict.rarityScore}
                  explanation={conflict.explanations.rarity}
                  colorClass="bg-purple-50 dark:bg-purple-900/20"
                />
                <ConflictScoreCard
                  title="Seniority"
                  score={conflict.seniorityScore}
                  explanation={conflict.explanations.seniority}
                  colorClass="bg-green-50 dark:bg-green-900/20"
                />
              </div>
              
              <div className="mb-4">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Summary:</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-3 rounded">
                  {conflict.explanations.summary}
                </div>
              </div>
              
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Students Affected ({conflict.conflictingStudentIds.length}):
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {conflict.conflictingStudentIds.slice(0, 9).map((stdId) => (
                    <StudentCard
                      key={stdId}
                      student={getStudentInfo(stdId)}
                      stdId={stdId}
                    />
                  ))}
                  {conflict.conflictingStudentIds.length > 9 && (
                    <div className="bg-gray-100 dark:bg-gray-600 p-2 rounded text-sm text-gray-600 dark:text-gray-300 text-center">
                      +{conflict.conflictingStudentIds.length - 9} more students
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading conflicts...</p>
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
            onClick={loadData}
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
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Course Conflict Report</h1>
                  <p className="mt-2 text-gray-600 dark:text-gray-300">
                    View conflicting courses and their relevant information
                  </p>
                </div>
              </div>
            </div>
          </div>

        {/* Semester Selector */}
        <div className="mb-6">
          <label htmlFor="semester" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select Semester:
          </label>
          <select
            id="semester"
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            {semesters.map(sem => {
              const semType = sem.slice(0, 2);
              const year = sem.slice(2);
              const semesterName = semType === 'fa' ? 'Fall' : 'Spring';
              return (
                <option key={sem} value={sem}>
                  {`${semesterName} ${year}`}
                </option>
              );
            })}
          </select>
        </div>

        {/* View Mode Toggle */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">View Mode:</label>
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('matrix')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'matrix' 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Matrix View
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Detailed List
              </button>
              <button
                onClick={() => setViewMode('planned')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'planned' 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Planned Classes
              </button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 w-full">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{conflicts.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Total Conflicts</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {totalStudentsAffected}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Students Affected</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {conflictsWithScores.length > 0 ? conflictsWithScores[0].totalScore.toFixed(1) : '0.0'}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Highest Score</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {conflictsWithScores.length > 0 ? 
                (conflictsWithScores.reduce((sum, c) => sum + c.totalScore, 0) / conflictsWithScores.length).toFixed(1) : 
                '0.0'
              }
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Avg Score</div>
          </div>
        </div>

        {/* Conflicts Display */}
        {conflicts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <div className="text-gray-500 dark:text-gray-400 text-lg">No conflicts found for {selectedSemester.toUpperCase()}</div>
            <p className="text-gray-400 dark:text-gray-500 mt-2">All students have non-conflicting course plans</p>
          </div>
        ) : viewMode === 'planned' ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Planned Class List</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Shows all courses and the students who plan to take them in {selectedSemester.toUpperCase()}
              </p>
            </div>
            
            <div className="p-6">
              <PlannedClassList 
                courses={courses}
                students={students}
                planned={planned}
                selectedSemester={selectedSemester}
                conflicts={conflicts}
                getCourseInfo={getCourseInfo}
                getStudentInfo={getStudentInfo}
              />
            </div>
          </div>
        ) : viewMode === 'matrix' ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Course Conflicts Matrix</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Shows which courses have students planning to take both courses in the same semester
              </p>
            </div>
            
            <div className="w-full overflow-x-auto overflow-y-visible">
              <ConflictsMatrix 
                conflicts={conflicts} 
                conflictsWithScores={conflictsWithScores}
                courses={courses} 
                students={students}
                getCourseInfo={getCourseInfo}
                getStudentInfo={getStudentInfo}
              />
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Detailed Conflicts List</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Comprehensive view of all conflicts with scoring breakdown and affected students
              </p>
            </div>
            
            <div className="p-6">
              <ConflictsList />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>This is a temporary page for viewing course conflicts</p>
          <p>Data loaded from CSV files in the Resources folder</p>
        </div>
        </div>
    </div>
  );
}
