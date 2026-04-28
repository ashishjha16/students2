import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BookOpen,
  Bell,
  CheckCircle2,
  XCircle,
  Phone,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Badge } from "@/components/ui/badge";
import PortalLayout from "@/components/PortalLayout";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { getStudentByEmail, getAttendanceByStudent, getLeavesByClass } = useApp();
  const [student, setStudent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem("studentEmail");
    const isLoggedIn = localStorage.getItem("studentLoggedIn");

    if (!isLoggedIn || !email) {
      navigate("/student/login");
      return;
    }

    const studentData = getStudentByEmail(email);
    
    if (!studentData) {
      navigate("/student/login");
      return;
    }

    setStudent(studentData);
    setIsLoading(false);
  }, [navigate, getStudentByEmail]);

  const handleLogout = () => {
    localStorage.removeItem("studentLoggedIn");
    localStorage.removeItem("studentEmail");
    navigate("/student/login");
  };

  if (isLoading || !student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const attendance = getAttendanceByStudent(student.id);
  const presentDays = attendance.filter((a) => a.status === "present").length;
  const totalDays = attendance.length;
  const leaveRequests = getLeavesByClass(student.classId);
  const studentLeaves = leaveRequests.filter((l) => l.studentId === student.id);

  return (
    <PortalLayout
      role="student"
      title="My Dashboard"
      onLogout={handleLogout}
      rightContent={
        <>
          <button className="p-2 hover:bg-gray-100 rounded-lg relative">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
            {student.name.charAt(0).toUpperCase()}
          </div>
        </>
      }
    >
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Welcome back, {student.name}!</h2>
            <p className="text-gray-600 mt-1">
              You're in {student.className}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Days Present
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{presentDays}</div>
                <p className="text-xs text-gray-500 mt-1">out of {totalDays} days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Attendance %
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${
                  student.attendancePercentage >= 75 ? "text-green-600" : "text-red-600"
                }`}>
                  {student.attendancePercentage}%
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                  <div
                    className={`h-2 rounded-full ${
                      student.attendancePercentage >= 75 ? "bg-green-600" : "bg-red-600"
                    }`}
                    style={{ width: `${student.attendancePercentage}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Pending Leaves
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">
                  {studentLeaves.filter((l) => l.status === "pending").length}
                </div>
                <p className="text-xs text-gray-500 mt-1">awaiting approval</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Approved Leaves
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {studentLeaves.filter((l) => l.status === "approved").length}
                </div>
                <p className="text-xs text-gray-500 mt-1">approved requests</p>
              </CardContent>
            </Card>
          </div>

          {/* Student Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Full Name</p>
                      <p className="text-lg font-semibold text-gray-900">{student.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">PRN Number</p>
                      <p className="text-lg font-semibold text-gray-900">{student.prn}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Class</p>
                      <p className="text-lg font-semibold text-gray-900">{student.className}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Date of Birth</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(student.dateOfBirth).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Student Phone</p>
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-primary" />
                        <p className="text-lg font-semibold text-gray-900">{student.studentPhone}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Parent Phone</p>
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-primary" />
                        <p className="text-lg font-semibold text-gray-900">{student.parentPhone}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Attendance History */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Recent Attendance</CardTitle>
              <CardDescription>Last 10 attendance records</CardDescription>
            </CardHeader>
            <CardContent>
              {attendance.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No attendance records yet</p>
              ) : (
                <div className="space-y-3">
                  {attendance
                    .slice(-10)
                    .reverse()
                    .map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {new Date(record.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {record.status === "present" ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <Badge variant="default" className="bg-green-100 text-green-800">
                                Present
                              </Badge>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-red-600" />
                              <Badge variant="default" className="bg-red-100 text-red-800">
                                Absent
                              </Badge>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Leave Requests Status */}
          {studentLeaves.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Leave Request Status</CardTitle>
                <CardDescription>Your recent leave applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {studentLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="flex items-start justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{leave.description}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Applied on {new Date(leave.date).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={
                          leave.status === "approved"
                            ? "default"
                            : leave.status === "denied"
                            ? "destructive"
                            : "secondary"
                        }
                        className={
                          leave.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : leave.status === "denied"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
    </PortalLayout>
  );
}
