import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Bell, CheckCircle2, XCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function AttendanceDetails() {
  const navigate = useNavigate();
  const { getStudentByEmail, getAttendanceByStudent } = useApp();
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

  if (isLoading || !student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const attendance = getAttendanceByStudent(student.id);
  const presentDays = attendance.filter((a) => a.status === "present").length;
  const absentDays = attendance.filter((a) => a.status === "absent").length;
  const totalDays = attendance.length;

  return (
    <PortalLayout
      role="student"
      title="Attendance Details"
      onLogout={() => {
        localStorage.removeItem("studentLoggedIn");
        localStorage.removeItem("studentEmail");
        navigate("/student/login");
      }}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Days
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{totalDays}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Days Present
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{presentDays}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Days Absent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{absentDays}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Percentage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`text-3xl font-bold ${
                    student.attendancePercentage >= 75 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {student.attendancePercentage}%
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Attendance Records</CardTitle>
              <CardDescription>
                Complete history of your attendance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {attendance.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No attendance records yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Date
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((record) => (
                          <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <p className="font-medium text-gray-900">
                                {new Date(record.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                {record.status === "present" ? (
                                  <>
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    <Badge className="bg-green-100 text-green-800">
                                      Present
                                    </Badge>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-5 h-5 text-red-600" />
                                    <Badge className="bg-red-100 text-red-800">
                                      Absent
                                    </Badge>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
    </PortalLayout>
  );
}
