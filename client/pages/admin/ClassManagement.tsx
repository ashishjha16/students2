import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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
import {
  Bell,
  Users,
  AlertCircle,
  CheckCircle2,
  Plus,
  Pencil,
} from "lucide-react";
import { Student, useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

const YEAR_OPTIONS: Array<Student["year"] | "all"> = [
  "all",
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year",
];

export default function ClassManagement() {
  const navigate = useNavigate();
  const { classes, addClass, updateClass, getStudentsByClass, teachers } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState<{
    year: Student["year"];
    division: string;
    classTeacher1Id: string;
    classTeacher2Id: string;
    classTeacher1Name: string;
    classTeacher2Name: string;
  }>({
    year: "First Year",
    division: "",
    classTeacher1Id: "",
    classTeacher2Id: "",
    classTeacher1Name: "",
    classTeacher2Name: "",
  });

  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    year: Student["year"];
    division: string;
    classTeacher1Id: string;
    classTeacher2Id: string;
    classTeacher1Name: string;
    classTeacher2Name: string;
  } | null>(null);

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  const recentClass = useMemo(() => {
    if (classes.length === 0) {
      return null;
    }
    return [...classes].sort((a, b) => {
      const timeA = Date.parse(a.createdAt || "");
      const timeB = Date.parse(b.createdAt || "");
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    })[0];
  }, [classes]);

  useEffect(() => {
    if (!selectedClassId && recentClass) {
      setSelectedClassId(recentClass.id);
      return;
    }
    if (selectedClassId && !classes.some((cls) => cls.id === selectedClassId)) {
      setSelectedClassId(recentClass?.id || "");
    }
  }, [recentClass, selectedClassId, classes]);

  const selectedClass = classes.find((cls) => cls.id === selectedClassId) || recentClass || null;
  const studentsInSelection = selectedClass ? getStudentsByClass(selectedClass.id) : [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleYearChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      year: value as Student["year"],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.division.trim()) {
      setError("Division name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      addClass({
        year: formData.year,
        division: formData.division.trim(),
        classTeacher1Id: formData.classTeacher1Id,
        classTeacher2Id: formData.classTeacher2Id,
        classTeacher1Name: formData.classTeacher1Name.trim(),
        classTeacher2Name: formData.classTeacher2Name.trim(),
      });

      setSuccess(true);
      setFormData({
        year: "First Year",
        division: "",
        classTeacher1Id: "",
        classTeacher2Id: "",
        classTeacher1Name: "",
        classTeacher2Name: "",
      });

      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create class. Please try again.");
    }

    setIsSubmitting(false);
  };

  const startEdit = (classItem: (typeof classes)[number]) => {
    setEditingClassId(classItem.id);
    setEditForm({
      year: classItem.year,
      division: classItem.division,
      classTeacher1Id: classItem.classTeacher1Id || "",
      classTeacher2Id: classItem.classTeacher2Id || "",
      classTeacher1Name: classItem.classTeacher1Name || "",
      classTeacher2Name: classItem.classTeacher2Name || "",
    });
  };

  const cancelEdit = () => {
    setEditingClassId(null);
    setEditForm(null);
  };

  const saveEdit = (classId: string) => {
    if (!editForm) {
      return;
    }
    try {
      updateClass(classId, {
        year: editForm.year,
        division: editForm.division.trim(),
        classTeacher1Id: editForm.classTeacher1Id,
        classTeacher2Id: editForm.classTeacher2Id,
        classTeacher1Name: editForm.classTeacher1Name.trim(),
        classTeacher2Name: editForm.classTeacher2Name.trim(),
      });
      setSuccess(true);
      cancelEdit();
      window.setTimeout(() => setSuccess(false), 2500);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Failed to update division");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  if (!isLoggedIn) {
    return null;
  }

  return (
    <PortalLayout
      role="admin"
      title="Class Management"
      onLogout={handleLogout}
      rightContent={
        <button type="button" className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
      <div className="max-w-5xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Manage Classes</h2>
          <p className="text-gray-600 mt-1">
            Create and manage classes in your institution
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Division</CardTitle>
              <CardDescription>Add a new division with class teachers</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mb-4 bg-green-50 border-green-200">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Class created successfully!
                  </AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="class-year">
                    Year *
                  </label>
                  <Select value={formData.year} onValueChange={handleYearChange}>
                    <SelectTrigger id="class-year" disabled={isSubmitting}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="First Year">First Year</SelectItem>
                      <SelectItem value="Second Year">Second Year</SelectItem>
                      <SelectItem value="Third Year">Third Year</SelectItem>
                      <SelectItem value="Final Year">Final Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="class-division">
                    Division name *
                  </label>
                  <Input
                    id="class-division"
                    type="text"
                    name="division"
                    placeholder="e.g., Division G"
                    value={formData.division}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="class-teacher-1">
                    Class Teacher 1
                  </label>
                  {teachers.length > 0 ? (
                    <Select
                      value={formData.classTeacher1Id || "__custom__"}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          classTeacher1Id: value === "__custom__" ? "" : value,
                        }))
                      }
                    >
                      <SelectTrigger id="class-teacher-1" disabled={isSubmitting}>
                        <SelectValue placeholder="Select class teacher 1" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__custom__">Enter custom name</SelectItem>
                        {teachers.map((teacher) => (
                          <SelectItem key={`t1-${teacher.id}`} value={teacher.id}>
                            {teacher.name} — {teacher.subject}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : null}
                  {(teachers.length === 0 || !formData.classTeacher1Id) && (
                    <Input
                      placeholder="Class Teacher 1 name"
                      value={formData.classTeacher1Name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, classTeacher1Name: e.target.value }))
                      }
                      disabled={isSubmitting}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="class-teacher-2">
                    Class Teacher 2
                  </label>
                  {teachers.length > 0 ? (
                    <Select
                      value={formData.classTeacher2Id || "__custom__"}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          classTeacher2Id: value === "__custom__" ? "" : value,
                        }))
                      }
                    >
                      <SelectTrigger id="class-teacher-2" disabled={isSubmitting}>
                        <SelectValue placeholder="Select class teacher 2" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__custom__">Enter custom name</SelectItem>
                        {teachers.map((teacher) => (
                          <SelectItem key={`t2-${teacher.id}`} value={teacher.id}>
                            {teacher.name} — {teacher.subject}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : null}
                  {(teachers.length === 0 || !formData.classTeacher2Id) && (
                    <Input
                      placeholder="Class Teacher 2 name"
                      value={formData.classTeacher2Name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, classTeacher2Name: e.target.value }))
                      }
                      disabled={isSubmitting}
                    />
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={isSubmitting}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Creating..." : "Create Division"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Latest Division</CardTitle>
                <CardDescription>
                  Opens the most recently created division by default.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!recentClass ? (
                  <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-10 text-center">
                    <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">No divisions created yet</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedClassId(recentClass.id)}
                    className="w-full text-left rounded-lg border border-gray-200 hover:border-primary/40 hover:bg-gray-50 transition-colors p-4"
                  >
                    <p className="text-sm text-gray-500">Recent division</p>
                    <h4 className="font-semibold text-gray-900 mt-1">
                      {recentClass.year} - {recentClass.division}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Class Teacher 1: {recentClass.classTeacher1Name || "Not assigned"}
                    </p>
                    <p className="text-sm text-gray-600">
                      Class Teacher 2: {recentClass.classTeacher2Name || "Not assigned"}
                    </p>
                    <p className="text-sm text-gray-700 mt-2">
                      Total students: {getStudentsByClass(recentClass.id).length}
                    </p>
                  </button>
                )}

                {selectedClass && studentsInSelection.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-10 text-center">
                    <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">No students found in this division</p>
                  </div>
                ) : selectedClass ? (
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100 max-h-72 overflow-y-auto">
                    {studentsInSelection.map((student) => (
                      <li
                        key={student.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-3 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{student.name}</p>
                          <p className="text-xs text-gray-500">
                            {student.year}
                            {student.division ? ` · ${student.division}` : ""}
                            {student.rollNumber ? ` · Roll ${student.rollNumber}` : ""}
                          </p>
                        </div>
                        <Link
                          to={
                            student.classId
                              ? `/admin/students?classId=${student.classId}`
                              : "/admin/students"
                          }
                          className="text-primary text-xs sm:text-sm hover:underline shrink-0"
                        >
                          Open in Students
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Division Management ({classes.length})</CardTitle>
                <CardDescription>Edit year, division and class teachers</CardDescription>
              </CardHeader>
              <CardContent>
                {classes.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">No divisions created yet</p>
                ) : (
                  <div className="space-y-3">
                    {classes.map((cls) => {
                      const studentCount = getStudentsByClass(cls.id).length;
                      const isEditing = editingClassId === cls.id && editForm;
                      return (
                        <Card key={cls.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4 space-y-4">
                            {isEditing ? (
                              <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <Select
                                    value={editForm.year}
                                    onValueChange={(value) =>
                                      setEditForm((prev) =>
                                        prev ? { ...prev, year: value as Student["year"] } : prev,
                                      )
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {YEAR_OPTIONS.filter((year) => year !== "all").map((year) => (
                                        <SelectItem key={`edit-year-${year}`} value={year}>
                                          {year}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Input
                                    value={editForm.division}
                                    onChange={(e) =>
                                      setEditForm((prev) =>
                                        prev ? { ...prev, division: e.target.value } : prev,
                                      )
                                    }
                                    placeholder="Division name"
                                  />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {teachers.length > 0 ? (
                                    <Select
                                      value={editForm.classTeacher1Id || "__custom__"}
                                      onValueChange={(value) =>
                                        setEditForm((prev) =>
                                          prev
                                            ? {
                                                ...prev,
                                                classTeacher1Id: value === "__custom__" ? "" : value,
                                              }
                                            : prev,
                                        )
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Class Teacher 1" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="__custom__">Custom name</SelectItem>
                                        {teachers.map((teacher) => (
                                          <SelectItem key={`edit1-${teacher.id}`} value={teacher.id}>
                                            {teacher.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  ) : null}
                                  {(teachers.length === 0 || !editForm.classTeacher1Id) && (
                                    <Input
                                      value={editForm.classTeacher1Name}
                                      onChange={(e) =>
                                        setEditForm((prev) =>
                                          prev ? { ...prev, classTeacher1Name: e.target.value } : prev,
                                        )
                                      }
                                      placeholder="Class Teacher 1"
                                    />
                                  )}
                                  {teachers.length > 0 ? (
                                    <Select
                                      value={editForm.classTeacher2Id || "__custom__"}
                                      onValueChange={(value) =>
                                        setEditForm((prev) =>
                                          prev
                                            ? {
                                                ...prev,
                                                classTeacher2Id: value === "__custom__" ? "" : value,
                                              }
                                            : prev,
                                        )
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Class Teacher 2" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="__custom__">Custom name</SelectItem>
                                        {teachers.map((teacher) => (
                                          <SelectItem key={`edit2-${teacher.id}`} value={teacher.id}>
                                            {teacher.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  ) : null}
                                  {(teachers.length === 0 || !editForm.classTeacher2Id) && (
                                    <Input
                                      value={editForm.classTeacher2Name}
                                      onChange={(e) =>
                                        setEditForm((prev) =>
                                          prev ? { ...prev, classTeacher2Name: e.target.value } : prev,
                                        )
                                      }
                                      placeholder="Class Teacher 2"
                                    />
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <Button onClick={() => saveEdit(cls.id)} size="sm">
                                    Save
                                  </Button>
                                  <Button variant="outline" onClick={cancelEdit} size="sm">
                                    Cancel
                                  </Button>
                                </div>
                              </>
                            ) : (
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                  <h4 className="font-semibold text-gray-900">
                                    {cls.year} - {cls.division}
                                  </h4>
                                  <p className="text-xs text-gray-500 mt-1">
                                    Teacher 1: {cls.classTeacher1Name || "Not assigned"}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Teacher 2: {cls.classTeacher2Name || "Not assigned"}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-gray-900">
                                    {studentCount} student{studentCount !== 1 ? "s" : ""}
                                  </span>
                                  <Button variant="outline" size="sm" onClick={() => startEdit(cls)}>
                                    <Pencil className="w-4 h-4 mr-1" />
                                    Edit
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedClassId(cls.id)}
                                  >
                                    Open
                                  </Button>
                                </div>
                              </div>
                            )}
                            {!isEditing && (
                              <Link
                                to={`/admin/students?classId=${cls.id}`}
                                className="text-primary text-xs sm:text-sm hover:underline"
                              >
                                Open in Students
                              </Link>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
