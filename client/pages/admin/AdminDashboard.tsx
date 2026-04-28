import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bell,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { classes, students, teachers, attendance, leaveRequests } = useApp();

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  if (!localStorage.getItem("adminLoggedIn")) {
    return null;
  }

  const today = new Date().toISOString().split("T")[0];
  const todayAttendanceRecords = attendance.filter((record) => record.date === today);
  const todayPresentCount = todayAttendanceRecords.filter(
    (record) => record.status === "present",
  ).length;
  const todayAttendancePercentage = todayAttendanceRecords.length
    ? Math.round((todayPresentCount / todayAttendanceRecords.length) * 100)
    : 0;
  const pendingLeaveRequests = leaveRequests.filter(
    (leave) => leave.status === "pending",
  ).length;

  return (
    <PortalLayout
      role="admin"
      title="Admin Dashboard"
      onLogout={handleLogout}
      rightContent={
        <>
          <button className="p-2 hover:bg-gray-100 rounded-lg relative">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
            A
          </div>
        </>
      }
    >
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, Admin</h2>
            <p className="text-gray-600">
              Here's an overview of your institution's attendance system
            </p>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Classes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {classes.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">Active classes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Students
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {students.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">Enrolled</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Teachers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {teachers.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">On staff</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Today Attendance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {todayAttendancePercentage}%
                </div>
                <p className="text-xs text-gray-500 mt-1">Average</p>
              </CardContent>
            </Card>

            <Card className="bg-red-50 border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-red-600">
                  Pending Leaves
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">
                  {pendingLeaveRequests}
                </div>
                <p className="text-xs text-red-500 mt-1">Awaiting approval</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest updates from localStorage-backed data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4 pb-4 border-b">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Student records loaded</p>
                    <p className="text-sm text-gray-600">{students.length} students available in admin portal</p>
                    <p className="text-xs text-gray-500 mt-1">Refresh-safe local data</p>
                  </div>
                </div>

                <div className="flex gap-4 pb-4 border-b">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Teacher records loaded</p>
                    <p className="text-sm text-gray-600">{teachers.length} teachers available in admin portal</p>
                    <p className="text-xs text-gray-500 mt-1">Local signup data</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Pending leave requests</p>
                    <p className="text-sm text-gray-600">{pendingLeaveRequests} requests awaiting review</p>
                    <p className="text-xs text-gray-500 mt-1">Updated from app state</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
    </PortalLayout>
  );
}

// Icon import helper
function CheckCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
