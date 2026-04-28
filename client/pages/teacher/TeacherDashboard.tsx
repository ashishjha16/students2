import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Bell } from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { getTeacherByEmail, getStudentsByClass } = useApp();
  const [teacher, setTeacher] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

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

    setTeacher(teacherData);
    setIsLoading(false);
  }, [navigate, getTeacherByEmail]);

  const handleLogout = () => {
    localStorage.removeItem("teacherLoggedIn");
    localStorage.removeItem("teacherEmail");
    navigate("/teacher/login");
  };

  if (isLoading || !teacher) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <BookOpen className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce" />
      </div>
    );
  }

  const totalStudents = teacher.classIds.reduce((sum: number, classId: string) => {
    return sum + getStudentsByClass(classId).length;
  }, 0);

  return (
    <PortalLayout
      role="teacher"
      title="Teacher Dashboard"
      onLogout={handleLogout}
      rightContent={
        <>
          <button className="p-2 hover:bg-gray-100 rounded-lg relative">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
            {teacher.name.charAt(0).toUpperCase()}
          </div>
        </>
      }
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Welcome back, {teacher.name}!</h2>
        <p className="text-gray-600 mt-1">
          {teacher.subject} • {teacher.classIds.length} class{teacher.classIds.length !== 1 ? "es" : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Assigned Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{teacher.classIds.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalStudents}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Subject</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold text-gray-900">{teacher.subject}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-semibold text-gray-900">{teacher.phone}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Start</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4 pb-4 border-b">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-gray-900">Open the menu to navigate</p>
                <p className="text-sm text-gray-600">Use the hamburger menu to reach classes, attendance, and reports.</p>
              </div>
            </div>

            <div className="flex gap-4 pb-4 border-b">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-gray-900">Take attendance from My Class</p>
                <p className="text-sm text-gray-600">Each assigned class still opens the same attendance flow.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-gray-900">Review reports anytime</p>
                <p className="text-sm text-gray-600">Attendance history remains available from the sidebar.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </PortalLayout>
  );
}
