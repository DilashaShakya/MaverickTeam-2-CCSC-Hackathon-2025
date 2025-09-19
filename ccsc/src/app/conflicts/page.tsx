'use client';

import { useState, useEffect } from 'react';
import { conflict, Course, Student } from '../Data/interfaces';

interface ConflictsResponse {
  success: boolean;
  semester: string;
  conflicts: conflict[];
  courses: Course[];
  students: Student[];
  totalConflicts: number;
  totalStudentsAffected: number;
  avgStudentsPerConflict: number;
  error?: string;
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
      
      // Fetch data from API route
      const response = await fetch(`/api/conflicts?semester=${selectedSemester}`);
      const data: ConflictsResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to load conflicts');
      }
      
      setConflicts(data.conflicts);
      setCourses(data.courses);
      setStudents(data.students);
      setTotalStudentsAffected(data.totalStudentsAffected);
      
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
              {conflicts.length > 0 ? Math.round(conflicts.reduce((sum, conflict) => sum + conflict.stdIds.length, 0) / conflicts.length) : 0}
            </div>
            <div className="text-sm text-gray-600">Avg Students per Conflict</div>
          </div>
        </div>

        {/* Conflicts List */}
        {conflicts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500 text-lg">No conflicts found for {selectedSemester.toUpperCase()}</div>
            <p className="text-gray-400 mt-2">All students have non-conflicting course plans</p>
          </div>
        ) : (
          <div className="space-y-6">
            {conflicts.map((conflict, index) => {
              const course1 = getCourseInfo(conflict.crsId1);
              const course2 = getCourseInfo(conflict.crsId2);
              
              return (
                <div key={index} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Conflict #{index + 1}
                      </h3>
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                        {getConflictingStudentsCount(conflict)} students affected
                      </span>
                    </div>
                  </div>
                  
                  <div className="px-6 py-4">
                    {/* Course Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Course 1</h4>
                        {course1 ? (
                          <div>
                            <div className="text-lg font-semibold">
                              {course1.deptCode} {course1.crsNum}
                            </div>
                            <div className="text-gray-600">{course1.title}</div>
                            <div className="text-sm text-gray-500">
                              {course1.minHours}-{course1.maxHours} credit hours
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-500">Course not found: {conflict.crsId1}</div>
                        )}
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Course 2</h4>
                        {course2 ? (
                          <div>
                            <div className="text-lg font-semibold">
                              {course2.deptCode} {course2.crsNum}
                            </div>
                            <div className="text-gray-600">{course2.title}</div>
                            <div className="text-sm text-gray-500">
                              {course2.minHours}-{course2.maxHours} credit hours
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-500">Course not found: {conflict.crsId2}</div>
                        )}
                      </div>
                    </div>

                    {/* Conflicting Students */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">
                        Conflicting Students ({conflict.stdIds.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {conflict.stdIds.map(stdId => {
                          const student = getStudentInfo(stdId);
                          return (
                            <div key={stdId} className="bg-gray-50 rounded-lg p-3">
                              {student ? (
                                <div>
                                  <div className="font-medium text-gray-900">{student.name}</div>
                                  <div className="text-sm text-gray-600">{student.email}</div>
                                  <div className="text-xs text-gray-500">ID: {stdId}</div>
                                </div>
                              ) : (
                                <div className="text-gray-500">Student not found: {stdId}</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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
