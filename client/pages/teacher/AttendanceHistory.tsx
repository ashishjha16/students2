import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, Bell } from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function AttendanceHistory() {
  const navigate = useNavigate();
  const { getTeacherByEmail, getClassById, getAttendanceByClass } = useApp();
  const [teacher, setTeacher] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classes, setClasses] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);

  useEffect(() => {
    const email = localStorage.getItem("teacherEmail");
    const isLoggedIn = localStorage.getItem("teacherLoggedIn");

    if (!isLoggedIn || !email) {
      navigate("/teacher/login");
      return;
    }

    const teacherData = getTeacherByEmail(email);
    if (!teacherData) {
      navigate("/teacher/login");
      return;
    }

    const teacherClasses = teacherData.classIds
      .map((classId: string) => getClassById(classId))
      .filter((classItem: any) => classItem !== undefined);

    setTeacher(teacherData);
    setClasses(teacherClasses);

    if (teacherClasses.length > 0) {
      setSelectedClassId(teacherClasses[0].id);
      setAttendance(getAttendanceByClass(teacherClasses[0].id));
    }

    setIsLoading(false);
  }, [navigate, getTeacherByEmail, getClassById, getAttendanceByClass]);

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
    setAttendance(getAttendanceByClass(classId));
  };

  if (isLoading || !teacher) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <BookOpen className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce" />
      </div>
    );
  }

  const attendanceByDate = attendance.reduce((acc, record) => {
    const date = record.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(record);
    return acc;
  }, {} as Record<string, any[]>);

  const sortedDates = Object.keys(attendanceByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  );

  return (
    <PortalLayout
      role="teacher"
      title="Attendance History"
      onLogout={() => {
        localStorage.removeItem("teacherLoggedIn");
        localStorage.removeItem("teacherEmail");
        navigate("/teacher/login");
      }}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Attendance Records</h2>
        <p className="text-gray-600 mt-1">View past attendance records by class and date</p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Select Class</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {classes.map((cls) => (
              <Button
                key={cls.id}
                variant={selectedClassId === cls.id ? "default" : "outline"}
                className={selectedClassId === cls.id ? "bg-primary hover:bg-primary/90" : ""}
                onClick={() => handleClassChange(cls.id)}
              >
                {cls.year} - {cls.division}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {sortedDates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No attendance records found for this class</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => {
            const records = attendanceByDate[date];
            const presentCount = records.filter((r) => r.status === "present").length;
            const absentCount = records.filter((r) => r.status === "absent").length;

            return (
              <Card key={date}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>
                        {new Date(date).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </CardTitle>
                      <CardDescription>
                        {presentCount} Present, {absentCount} Absent
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge className="bg-green-100 text-green-800">{presentCount} Present</Badge>
                      <Badge className="bg-red-100 text-red-800">{absentCount} Absent</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {records
                      .sort((a, b) => a.studentId.localeCompare(b.studentId))
                      .map((record) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <p className="font-medium text-gray-900">Student ID: {record.studentId}</p>
                          <Badge
                            className={
                              record.status === "present"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }
                          >
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
