import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function AttendanceReports() {
  const navigate = useNavigate();
  const { classes, attendance, getClassById, getAttendanceByClass, getStudentsByClass } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState(classes.length > 0 ? classes[0].id : "");

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  if (!isLoggedIn) {
    return null;
  }

  const selectedClass = getClassById(selectedClassId);
  const classAttendance = getAttendanceByClass(selectedClassId);
  const students = getStudentsByClass(selectedClassId);

  // Calculate statistics
  const totalAttendanceRecords = classAttendance.length;
  const presentCount = classAttendance.filter((a) => a.status === "present").length;
  const absentCount = classAttendance.filter((a) => a.status === "absent").length;
  const attendancePercentage =
    totalAttendanceRecords > 0
      ? ((presentCount / totalAttendanceRecords) * 100).toFixed(1)
      : 0;

  // Group attendance by date
  const attendanceByDate = classAttendance.reduce((acc, record) => {
    const date = record.date;
    if (!acc[date]) {
      acc[date] = { present: 0, absent: 0 };
    }
    if (record.status === "present") {
      acc[date].present++;
    } else {
      acc[date].absent++;
    }
    return acc;
  }, {} as Record<string, { present: number; absent: number }>);

  const sortedDates = Object.keys(attendanceByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <PortalLayout
      role="admin"
      title="Attendance Reports"
      onLogout={handleLogout}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Attendance Analytics</h2>
            <p className="text-gray-600 mt-1">
              Analyze attendance patterns and statistics
            </p>
          </div>

          {/* Class Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Select Class</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.year} - {cls.division}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Class
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-gray-900">
                  {selectedClass?.year} - {selectedClass?.division}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Students
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{students.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Overall Attendance %
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${
                  parseFloat(attendancePercentage as string) >= 75 ? "text-green-600" : "text-red-600"
                }`}>
                  {attendancePercentage}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Records
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {totalAttendanceRecords}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Overall Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-gray-600">Present Days</span>
                    </div>
                    <span className="text-2xl font-bold text-green-600">{presentCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-600" />
                      <span className="text-gray-600">Absent Days</span>
                    </div>
                    <span className="text-2xl font-bold text-red-600">{absentCount}</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">Total Records</span>
                      <span className="text-2xl font-bold text-primary">
                        {totalAttendanceRecords}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attendance by Date</CardTitle>
                <CardDescription>Last 5 attendance days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sortedDates.slice(0, 5).map((date) => {
                    const data = attendanceByDate[date];
                    const dayPercentage =
                      data.present + data.absent > 0
                        ? ((data.present / (data.present + data.absent)) * 100).toFixed(0)
                        : 0;
                    return (
                      <div key={date}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(date).toLocaleDateString()}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {dayPercentage}%
                          </Badge>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-green-600"
                            style={{
                              width: `${dayPercentage}%`,
                            }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {data.present} present, {data.absent} absent
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Records */}
          <Card>
            <CardHeader>
              <CardTitle>All Attendance Records</CardTitle>
              <CardDescription>Complete attendance history for this class</CardDescription>
            </CardHeader>
            <CardContent>
              {sortedDates.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  No attendance records found
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedDates.map((date) => {
                    const data = attendanceByDate[date];
                    return (
                      <Card key={date} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-gray-900">
                              {new Date(date).toLocaleDateString("en-US", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </h4>
                            <div className="flex gap-2">
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                {data.present} Present
                              </Badge>
                              <Badge className="bg-red-100 text-red-800 text-xs">
                                {data.absent} Absent
                              </Badge>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full bg-green-600"
                              style={{
                                width: `${
                                  data.present + data.absent > 0
                                    ? ((data.present / (data.present + data.absent)) * 100).toFixed(0)
                                    : 0
                                }%`,
                              }}
                            ></div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
    </PortalLayout>
  );
}
