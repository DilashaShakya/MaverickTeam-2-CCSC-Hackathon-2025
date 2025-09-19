'use client';

import { useState, useEffect } from 'react';
import { conflict, Course, Student } from '../Data/interfaces';
import { parseAllCSVFilesFromPublic } from '../Data/csvParser';
import { findConflicts } from '../Data/conflictReport';

interface ConflictsMatrixProps {
  conflicts: conflict[];
  courses: Course[];
  students: Student[];
  getCourseInfo: (crsId: string) => Course | undefined;
  getStudentInfo: (stdId: string) => Student | undefined;
}

function ConflictsMatrix({ conflicts, courses, students, getCourseInfo, getStudentInfo }: ConflictsMatrixProps) {
  // Get all unique courses involved in conflicts
  const allCourseIds = new Set<string>();
  conflicts.forEach(conflict => {
    allCourseIds.add(conflict.crsId1);
    allCourseIds.add(conflict.crsId2);
  });
  
  const courseList = Array.from(allCourseIds).map(crsId => getCourseInfo(crsId)).filter(Boolean) as Course[];
  
  // Create a map of conflicts for quick lookup
  const conflictMap = new Map<string, Map<string, string[]>>();
  conflicts.forEach(conflict => {
    if (!conflictMap.has(conflict.crsId1)) {
      conflictMap.set(conflict.crsId1, new Map());
    }
    if (!conflictMap.has(conflict.crsId2)) {
      conflictMap.set(conflict.crsId2, new Map());
    }
    
    conflictMap.get(conflict.crsId1)!.set(conflict.crsId2, conflict.stdIds);
    conflictMap.get(conflict.crsId2)!.set(conflict.crsId1, conflict.stdIds);
  });

  return (
    <div className="w-full relative">
      <table className="w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
              Course
            </th>
            {courseList.map(course => (
              <th key={course.crsId} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {course.deptCode} {course.crsNum}
              </th>
            ))}
          </tr>
        </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {courseList.slice().reverse().map((rowCourse, rowIndex) => (
            <tr key={rowCourse.crsId} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="px-4 py-4 text-center w-20">
                <div className="text-sm font-medium text-gray-900">
                  {rowCourse.deptCode} {rowCourse.crsNum}
                </div>
              </td>
              {courseList.map((colCourse, colIndex) => {
                const isSameCourse = rowCourse.crsId === colCourse.crsId;
                const conflictData = conflictMap.get(rowCourse.crsId)?.get(colCourse.crsId);
                const hasConflict = conflictData && conflictData.length > 0;
                
                return (
                  <td key={colCourse.crsId} className="px-4 py-4 text-center">
                    {isSameCourse ? (
                      <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-gray-400 text-xs">—</span>
                      </div>
                    ) : hasConflict ? (
                      <div className="group relative">
                        <div className="w-8 h-8 bg-red-100 hover:bg-red-200 rounded flex items-center justify-center cursor-pointer transition-colors">
                          <span className="text-red-600 font-semibold text-sm">
                            {conflictData!.length}
                          </span>
                        </div>
                        
                        {/* Tooltip - positioned to appear below the cell */}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 min-w-[200px] shadow-lg">
                          <div className="text-center">
                            <div className="font-semibold mb-1">
                              {conflictData!.length} students affected
                            </div>
                            <div className="text-gray-300 text-xs">
                              {rowCourse.deptCode} {rowCourse.crsNum} ↔ {colCourse.deptCode} {colCourse.crsNum}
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
                      <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                        <span className="text-green-600 text-xs">✓</span>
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
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-100 rounded flex items-center justify-center">
              <span className="text-red-600 text-xs font-semibold">#</span>
            </div>
            <span className="text-gray-600">Number of conflicting students</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-100 rounded flex items-center justify-center">
              <span className="text-green-600 text-xs">✓</span>
            </div>
            <span className="text-gray-600">No conflicts</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-200 rounded flex items-center justify-center">
              <span className="text-gray-400 text-xs">—</span>
            </div>
            <span className="text-gray-600">Same course</span>
          </div>
        </div>
      </div>
    </div>
  );
}


export default function ConflictsPage() {
  const [conflicts, setConflicts] = useState<conflict[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSemester, setSelectedSemester] = useState('sp2026');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalStudentsAffected, setTotalStudentsAffected] = useState(0);

  const semesters = ['sp2026', 'fa2025', 'sp2025', 'fa2024'];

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
      
      // Calculate statistics
      const totalConflicts = conflicts.length;
      
      // Get unique students affected (avoid double counting)
      const allAffectedStudentIds = new Set<string>();
      conflicts.forEach(conflict => {
        conflict.stdIds.forEach(stdId => allAffectedStudentIds.add(stdId));
      });
      const totalStudentsAffected = allAffectedStudentIds.size;
      
      setConflicts(conflicts);
      setCourses(data.courses);
      setStudents(data.students);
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
          <h1 className="text-3xl font-bold text-gray-900">Course Conflicts</h1>
          <p className="mt-2 text-gray-600">
            View students who are planning to take conflicting courses in the same semester
          </p>
        </div>

        {/* Semester Selector */}
        <div className="mb-6">
          <label htmlFor="semester" className="block text-sm font-medium text-gray-700 mb-2">
            Select Semester:
          </label>
          <select
            id="semester"
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {semesters.map(sem => (
              <option key={sem} value={sem}>
                {sem.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-blue-600">{conflicts.length}</div>
            <div className="text-sm text-gray-600">Total Conflicts</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-green-600">
              {totalStudentsAffected}
            </div>
            <div className="text-sm text-gray-600">Students Affected</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-orange-600">
              {conflicts.length > 0 ? (conflicts.reduce((sum, conflict) => sum + conflict.stdIds.length, 0) / conflicts.length).toFixed(2) : '0.00'}
            </div>
            <div className="text-sm text-gray-600">Avg Students per Conflict</div>
          </div>
        </div>

        {/* Conflicts Matrix */}
        {conflicts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500 text-lg">No conflicts found for {selectedSemester.toUpperCase()}</div>
            <p className="text-gray-400 mt-2">All students have non-conflicting course plans</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Course Conflicts Matrix</h3>
              <p className="text-sm text-gray-600 mt-1">
                Shows which courses have students planning to take both courses in the same semester
              </p>
            </div>
            
            <div className="w-full overflow-x-auto overflow-y-visible">
              <ConflictsMatrix 
                conflicts={conflicts} 
                courses={courses} 
                students={students}
                getCourseInfo={getCourseInfo}
                getStudentInfo={getStudentInfo}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>This is a temporary page for viewing course conflicts</p>
          <p>Data loaded from CSV files in the Resources folder</p>
        </div>
      </div>
    </div>
  );
}
