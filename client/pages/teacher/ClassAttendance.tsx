import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  BookOpen,
  Bell,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function ClassAttendance() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { getTeacherByEmail, getClassById, getStudentsByClass, addAttendance } = useApp();
  
  const [teacher, setTeacher] = useState<any>(null);
  const [classData, setClassData] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const email = localStorage.getItem("teacherEmail");
    const isLoggedIn = localStorage.getItem("teacherLoggedIn");

    if (!isLoggedIn || !email) {
      navigate("/teacher/login");
      return;
    }

    const teacherData = getTeacherByEmail(email);
    if (!teacherData || !classId) {
      navigate("/teacher/my-classes");
      return;
    }

    const cls = getClassById(classId);
    if (!cls || !teacherData.classIds.includes(classId)) {
      navigate("/teacher/my-classes");
      return;
    }

    const studentList = getStudentsByClass(classId);
    
    setTeacher(teacherData);
    setClassData(cls);
    setStudents(studentList);
    
    // Initialize attendance state
    const initialAttendance: Record<string, boolean> = {};
    studentList.forEach((student) => {
      initialAttendance[student.id] = true; // Default to present
    });
    setAttendance(initialAttendance);
    
    setIsLoading(false);
  }, [navigate, getTeacherByEmail, getClassById, getStudentsByClass, classId]);

  const handleAttendanceChange = (studentId: string, isPresent: boolean) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: isPresent,
    }));
  };

  const handleMarkAllPresent = () => {
    const newAttendance: Record<string, boolean> = {};
    students.forEach((student) => {
      newAttendance[student.id] = true;
    });
    setAttendance(newAttendance);
  };

  const handleMarkAllAbsent = () => {
    const newAttendance: Record<string, boolean> = {};
    students.forEach((student) => {
      newAttendance[student.id] = false;
    });
    setAttendance(newAttendance);
  };

  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!attendanceDate) {
      setError("Please select a date");
      return;
    }

    setIsSaving(true);

    try {
      // Save attendance for each student
      Object.entries(attendance).forEach(([studentId, isPresent]) => {
        addAttendance({
          studentId,
          classId: classData.id,
          date: attendanceDate,
          status: isPresent ? "present" : "absent",
        });
      });

      setSuccess(true);
      setTimeout(() => {
        navigate("/teacher/attendance-history");
      }, 1500);
    } catch (err) {
      setError("Failed to save attendance. Please try again.");
    }

    setIsSaving(false);
  };

  if (isLoading || !teacher || !classData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <BookOpen className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce" />
      </div>
    );
  }

  const presentCount = Object.values(attendance).filter(Boolean).length;

  return (
    <PortalLayout
      role="teacher"
      title="Mark Attendance"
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
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Link to="/teacher/my-classes" className="inline-flex items-center gap-2 text-primary hover:underline mb-6">
              <ArrowLeft size={18} />
              Back to Classes
            </Link>

            {/* Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900">
                {classData.year} - {classData.division}
              </h2>
              <p className="text-gray-600 mt-1">
                {students.length} student{students.length !== 1 ? 's' : ''}
              </p>
            </div>

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-6 bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Attendance saved successfully! Redirecting...
                </AlertDescription>
              </Alert>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Attendance Form</CardTitle>
                <CardDescription>Mark attendance for {new Date(attendanceDate).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveAttendance} className="space-y-6">
                  {/* Date Selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Date *</label>
                    <Input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      disabled={isSaving}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleMarkAllPresent}
                      disabled={isSaving}
                    >
                      Mark All Present
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleMarkAllAbsent}
                      disabled={isSaving}
                    >
                      Mark All Absent
                    </Button>
                  </div>

                  {/* Attendance Summary */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-900">
                      <strong>Summary:</strong> {presentCount} Present / {students.length - presentCount} Absent
                    </p>
                  </div>

                  {/* Students List */}
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          id={student.id}
                          checked={attendance[student.id] ?? true}
                          onChange={(e) => handleAttendanceChange(student.id, e.target.checked)}
                          disabled={isSaving}
                          className="w-5 h-5 rounded border-gray-300 text-primary cursor-pointer"
                        />
                        <label htmlFor={student.id} className="flex-1 cursor-pointer">
                          <p className="font-medium text-gray-900">{student.name}</p>
                          <p className="text-sm text-gray-600">PRN: {student.prn}</p>
                        </label>
                        <div className="text-right">
                          {attendance[student.id] ? (
                            <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                              Present
                            </span>
                          ) : (
                            <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                              Absent
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Save Button */}
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Attendance"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
    </PortalLayout>
  );
}
