import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BookOpen } from "lucide-react";
import PortalLayout from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Student, useApp } from "@/context/AppContext";
import {
  buildDivisionSelectOptions,
  DIVISION_FILTER_ALL,
  studentMatchesYearAndDivisionFilter,
} from "@/lib/division-filter";

const YEAR_OPTIONS: Student["year"][] = [
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year",
];

export default function TeacherResults() {
  const navigate = useNavigate();
  const {
    getTeacherByEmail,
    students,
    classes,
    addResult,
  } = useApp();
  const [ready, setReady] = useState(false);
  const [teacherName, setTeacherName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [year, setYear] = useState<Student["year"]>("First Year");
  const [division, setDivision] = useState<string>(DIVISION_FILTER_ALL);
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [marksOrGrade, setMarksOrGrade] = useState("");
  const [feedback, setFeedback] = useState<"ok" | "err" | null>(null);

  useEffect(() => {
    const loggedIn = localStorage.getItem("teacherLoggedIn");
    const email = localStorage.getItem("teacherEmail");
    if (!loggedIn || !email) {
      navigate("/teacher/login");
      return;
    }
    const t = getTeacherByEmail(email);
    if (!t) {
      navigate("/teacher/login");
      return;
    }
    setTeacherId(t.id);
    setTeacherName(t.name);
    setReady(true);
  }, [navigate, getTeacherByEmail]);

  const divisionOptions = useMemo(
    () => buildDivisionSelectOptions(classes, students, year),
    [classes, students, year],
  );

  useEffect(() => {
    if (division !== DIVISION_FILTER_ALL && !divisionOptions.some((o) => o.value === division)) {
      setDivision(DIVISION_FILTER_ALL);
    }
  }, [divisionOptions, division]);

  const roster = useMemo(
    () =>
      students.filter((s) => studentMatchesYearAndDivisionFilter(s, year, division, classes)),
    [students, year, division, classes],
  );

  useEffect(() => {
    if (studentId && !roster.some((s) => s.id === studentId)) {
      setStudentId("");
    }
  }, [roster, studentId]);

  const handleLogout = () => {
    localStorage.removeItem("teacherLoggedIn");
    localStorage.removeItem("teacherEmail");
    navigate("/teacher/login");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (division === DIVISION_FILTER_ALL) {
      setFeedback("err");
      return;
    }
    const student = students.find((s) => s.id === studentId);
    if (!student || !subject.trim() || !marksOrGrade.trim()) {
      setFeedback("err");
      return;
    }
    addResult({
      studentId: student.id,
      studentName: student.name,
      year: student.year,
      division: student.division.trim() || "—",
      subject: subject.trim(),
      marksOrGrade: marksOrGrade.trim(),
      teacherId,
      teacherName,
    });
    setSubject("");
    setMarksOrGrade("");
    setFeedback("ok");
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <BookOpen className="w-12 h-12 text-primary animate-bounce" />
      </div>
    );
  }

  return (
    <PortalLayout
      role="teacher"
      title="Result"
      onLogout={handleLogout}
      rightContent={
        <button type="button" className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Enter results</h2>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Select a class and student, then record marks or a grade. Data is saved in this browser
            (localStorage).
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Result form</CardTitle>
            <CardDescription>Year and division must both be set before choosing a student.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {feedback === "ok" && (
                <Alert className="bg-green-50 border-green-200">
                  <AlertDescription className="text-green-900">Result saved.</AlertDescription>
                </Alert>
              )}
              {feedback === "err" && (
                <Alert variant="destructive">
                  <AlertDescription>
                    Pick a specific year and division, choose a student, and enter subject and marks
                    or grade.
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Year *</label>
                  <Select
                    value={year}
                    onValueChange={(v) => {
                      setYear(v as Student["year"]);
                      setDivision(DIVISION_FILTER_ALL);
                      setStudentId("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      {YEAR_OPTIONS.map((y) => (
                        <SelectItem key={y} value={y}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Division *</label>
                  <Select
                    value={division}
                    onValueChange={(v) => {
                      setDivision(v);
                      setStudentId("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Division" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={DIVISION_FILTER_ALL}>Select division…</SelectItem>
                      {divisionOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Student *</label>
                <Select value={studentId || "__none__"} onValueChange={(v) => setStudentId(v === "__none__" ? "" : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Select student…</SelectItem>
                    {roster.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} {s.rollNumber ? `(Roll ${s.rollNumber})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {division !== DIVISION_FILTER_ALL && roster.length === 0 && (
                  <p className="text-sm text-gray-500">No students in this selection.</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Subject *</label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g., Mathematics" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Marks / Grade *</label>
                <Input
                  value={marksOrGrade}
                  onChange={(e) => setMarksOrGrade(e.target.value)}
                  placeholder="e.g., 42 / 50 or A-"
                />
              </div>

              <Button type="submit" className="w-full sm:w-auto bg-primary hover:bg-primary/90">
                Save result
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
