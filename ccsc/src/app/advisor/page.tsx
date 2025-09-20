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
    <div className="min-h-screen app-background-blue text-black p-6 relative">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center border border-gray-800">
              <GraduationCap className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-black">Advisor Dashboard</h1>
              <p className="text-gray-600 font-mono text-sm">Academic planning and student management</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm text-gray-500">Academic Advisor</p>
              <p className="font-semibold text-black flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-black" fill="currentColor" viewBox="0 0 8 8">
                    <circle cx="4" cy="4" r="3"/>
                  </svg>
                </div>
                Dashboard Access
              </p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="group bg-gradient-to-r from-white via-blue-300 to-blue-600 text-black border-2 border-black"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <defs>
                  <linearGradient id="signOutGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#000000" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                  fill="url(#signOutGradient)"
                  className="group-hover:fill-black"
                />
              </svg>
              Sign Out
            </Button>
          </div>
        </div>
        
        {/* Progress Bar with Circle */}
        <div className="mb-6">
          <div className="flex items-center justify-end mb-3">
            <div className="w-8 h-8 rounded-full border border-gray-300 bg-white flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-400" style={{clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)'}}></div>
              <div className="absolute inset-0 bg-black" style={{clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)'}}></div>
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
                className="h-full bg-gray-200 rounded-full transition-all duration-500"
                style={{
                  width: `60%`,
                  backgroundImage: `repeating-linear-gradient(
                    45deg,
                    transparent,
                    transparent 4px,
                    rgba(0,0,0,0.05) 4px,
                    rgba(0,0,0,0.05) 8px
                  )`
                }}
              >
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* Student Quick Access */}
        <Card className="glassmorphism glassmorphism-hover">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center gap-3 text-xl font-semibold text-black">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-black" />
              </div>
              Student Quick Access
            </CardTitle>
            <CardDescription className="text-gray-600 mt-2">Enter a student ID to view their individual course planning dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <input
                type="text"
                placeholder="Enter Student ID (e.g., S001)"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-2xl bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-400 text-gray-800 placeholder-gray-500"
              />
              <Button 
                onClick={handleStudentView}
                disabled={!selectedStudentId.trim()}
                className="px-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg rounded-2xl"
              >
                View Student
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Course Conflicts and Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="bg-black/80 backdrop-blur-md border border-gray-800/30 shadow-lg rounded-2xl cursor-pointer"
            onClick={() => router.push("/conflicts")}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-lg text-white">Course Conflicts</CardTitle>
              </div>
              <CardDescription className="text-sm text-white/80">
                Analyze course scheduling conflicts and student impacts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-0 h-auto font-normal text-left text-white hover:scale-105 hover:bg-transparent hover:text-white transition-transform duration-200"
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
            className="bg-blue-300/80 backdrop-blur-md border border-blue-400/30 shadow-lg rounded-2xl cursor-pointer"
            onClick={() => router.push("/statistics")}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-black/20 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-black" />
                </div>
                <CardTitle className="text-lg text-black">Statistics</CardTitle>
              </div>
              <CardDescription className="text-sm text-black/80">
                View comprehensive enrollment and academic analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-0 h-auto font-normal text-left text-black hover:scale-105 hover:bg-transparent hover:text-black transition-transform duration-200"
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
        <Card className="glassmorphism glassmorphism-hover">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center gap-3 text-xl font-semibold text-black">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-black" />
              </div>
              Student Directory
            </CardTitle>
            <CardDescription className="text-gray-600 mt-2">Search and select students to view their course planning dashboard</CardDescription>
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
                className="pl-10 border-2 border-gray-200 rounded-2xl bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-400 text-gray-800 placeholder-gray-500"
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
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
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
  );
}
