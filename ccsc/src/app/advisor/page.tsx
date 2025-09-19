"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  AlertTriangle, 
  BarChart3, 
  GraduationCap,
  BookOpen,
  Calendar,
  Settings,
  LogOut
} from "lucide-react";

export default function AdvisorDashboard() {
  const router = useRouter();
  const [selectedStudentId, setSelectedStudentId] = useState("");

  const handleStudentView = () => {
    if (selectedStudentId.trim()) {
      router.push(`/student/${selectedStudentId}`);
    }
  };

  const handleLogout = () => {
    router.push("/login");
  };

  const quickActions = [
    {
      title: "Student View",
      description: "View individual student course plans and progress",
      icon: <Users className="h-8 w-8 text-blue-600" />,
      action: () => {
        const studentId = prompt("Enter Student ID (e.g., S001):");
        if (studentId) {
          router.push(`/student/${studentId}`);
        }
      },
      color: "bg-blue-50 hover:bg-blue-100 border-blue-200"
    },
    {
      title: "Course Conflicts",
      description: "Analyze course scheduling conflicts and student impacts",
      icon: <AlertTriangle className="h-8 w-8 text-red-600" />,
      action: () => router.push("/conflicts"),
      color: "bg-red-50 hover:bg-red-100 border-red-200"
    },
    {
      title: "Statistics",
      description: "View comprehensive enrollment and academic analytics",
      icon: <BarChart3 className="h-8 w-8 text-green-600" />,
      action: () => router.push("/statistics"),
      color: "bg-green-50 hover:bg-green-100 border-green-200"
    }
  ];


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
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <Card 
                key={index}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${action.color}`}
                onClick={action.action}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    {action.icon}
                    <CardTitle className="text-lg">{action.title}</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    {action.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start p-0 h-auto font-normal text-left"
                    onClick={(e) => {
                      e.stopPropagation();
                      action.action();
                    }}
                  >
                    Access →
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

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


      </div>
    </div>
  );
}
