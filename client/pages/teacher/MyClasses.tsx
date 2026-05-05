import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  BookOpen,
  Bell,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function MyClasses() {
  const navigate = useNavigate();
  const { getTeacherByEmail, getClassById, getStudentsByClass } = useApp();
  const [teacher, setTeacher] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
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

    // Get all classes for this teacher
    const teacherClasses = teacherData.classIds
      .map((classId: string) => {
        const classData = getClassById(classId);
        const roster = getStudentsByClass(classId);
        return classData
          ? {
              ...classData,
              studentCount: roster.length,
              students: roster,
            }
          : undefined;
      })
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    setClasses(teacherClasses);
    setIsLoading(false);
  }, [navigate, getTeacherByEmail, getClassById, getStudentsByClass]);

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

  return (
    <PortalLayout
      role="teacher"
      title="My Classes"
      onLogout={handleLogout}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          {/* Page Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Your Classes</h2>
            <p className="text-gray-600 mt-1">
              Select a class to mark attendance or view details
            </p>
          </div>

          {/* Classes Grid */}
          {classes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  You don't have any classes assigned yet
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.map((classData) => (
                <Card key={classData.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {classData.year}
                        </CardTitle>
                        <CardDescription className="text-base font-semibold">
                          {classData.division}
                        </CardDescription>
                      </div>
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Users className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-600">
                          {classData.studentCount} student{classData.studentCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-4">
                        Last updated: {new Date().toLocaleDateString()}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Link to={`/teacher/class-attendance/${classData.id}`}>
                        <Button className="w-full bg-primary hover:bg-primary/90">
                          Open Class
                        </Button>
                      </Link>
                      <Button variant="outline" className="w-full" disabled>
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
    </PortalLayout>
  );
}
