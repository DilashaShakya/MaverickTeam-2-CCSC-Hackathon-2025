"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  AlertTriangle, 
  BarChart3, 
  GraduationCap,
  BookOpen,
  Calendar,
  Settings,
  LogOut,
  Search
} from "lucide-react";
import { parseAllCSVFilesFromPublic } from "../Data/csvParser";
import { Student } from "../Data/interfaces";

export default function AdvisorDashboard() {
  const router = useRouter();
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await parseAllCSVFilesFromPublic();
      setStudents(data.students);
    } catch (error) {
      console.error("Failed to load students:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
      return;
    }

    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.stdId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  };

  const handleStudentView = () => {
    if (selectedStudentId.trim()) {
      router.push(`/student/${selectedStudentId}`);
    }
  };

  const handleStudentSelect = (studentId: string) => {
    router.push(`/student/${studentId}`);
  };

  const handleLogout = () => {
    router.push("/login");
  };



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <GraduationCap className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Advisor Dashboard</h1>
                <p className="text-gray-600">Academic planning and student management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={handleLogout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Student Quick Access */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Student Quick Access</h2>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>View Student Dashboard</span>
              </CardTitle>
              <CardDescription>
                Enter a student ID to view their individual course planning dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4">
                <input
                  type="text"
                  placeholder="Enter Student ID (e.g., S001)"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <Button 
                  onClick={handleStudentView}
                  disabled={!selectedStudentId.trim()}
                  className="px-6"
                >
                  View Student
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Course Conflicts and Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="cursor-pointer transition-all duration-200 hover:shadow-lg bg-red-50 hover:bg-red-100 border-red-200"
            onClick={() => router.push("/conflicts")}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-8 w-8 text-red-600" />
                <CardTitle className="text-lg">Course Conflicts</CardTitle>
              </div>
              <CardDescription className="text-sm">
                Analyze course scheduling conflicts and student impacts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-0 h-auto font-normal text-left"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push("/conflicts");
                }}
              >
                Access →
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer transition-all duration-200 hover:shadow-lg bg-green-50 hover:bg-green-100 border-green-200"
            onClick={() => router.push("/statistics")}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-8 w-8 text-green-600" />
                <CardTitle className="text-lg">Statistics</CardTitle>
              </div>
              <CardDescription className="text-sm">
                View comprehensive enrollment and academic analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-0 h-auto font-normal text-left"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push("/statistics");
                }}
              >
                Access →
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Student List */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">All Students</h2>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Student Directory</span>
              </CardTitle>
              <CardDescription>
                Search and select students to view their course planning dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Search Input */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search by name, ID, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Student List */}
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading students...</p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    {searchTerm ? "No students found matching your search." : "No students available."}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.stdId}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleStudentSelect(student.stdId)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">ID: {student.stdId}</div>
                          <div className="text-sm text-gray-500">{student.email}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-600">
                          Grad: {student.expGradDate}
                        </div>
                        <div className="text-xs text-gray-500">Click to view</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Results Summary */}
              {!loading && students.length > 0 && (
                <div className="mt-4 text-sm text-gray-600 text-center">
                  Showing {filteredStudents.length} of {students.length} students
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
