import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Users,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Student, useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";
import {
  buildDivisionSelectOptions,
  classFilterValue,
  DIVISION_FILTER_ALL,
  studentMatchesYearAndDivisionFilter,
} from "@/lib/division-filter";

const YEAR_OPTIONS: Array<Student["year"] | "all"> = [
  "all",
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year",
];

export default function StudentManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { students, classes, updateStudent, deleteStudent } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedYear, setSelectedYear] = useState<Student["year"] | "all">("all");
  const [selectedDivision, setSelectedDivision] = useState<string>(DIVISION_FILTER_ALL);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Student, "id"> | null>(null);

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  useEffect(() => {
    const classId = searchParams.get("classId");
    if (!classId) {
      return;
    }

    const cls = classes.find((c) => c.id === classId);
    if (cls) {
      setSelectedYear(cls.year);
      setSelectedDivision(classFilterValue(cls.id));
      return;
    }

    const student = students.find((item) => item.classId === classId);
    if (student?.year) {
      setSelectedYear(student.year);
    }
    if (student?.division) {
      setSelectedDivision(student.division.trim());
    }
  }, [searchParams, students, classes]);

  const divisionOptions = useMemo(
    () => buildDivisionSelectOptions(classes, students, selectedYear),
    [classes, students, selectedYear],
  );

  useEffect(() => {
    if (
      selectedDivision !== DIVISION_FILTER_ALL &&
      !divisionOptions.some((option) => option.value === selectedDivision)
    ) {
      setSelectedDivision(DIVISION_FILTER_ALL);
    }
  }, [divisionOptions, selectedDivision]);

  const filteredStudents = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const matchesDivisionScope = studentMatchesYearAndDivisionFilter(
        student,
        selectedYear,
        selectedDivision,
        classes,
      );
      const matchesSearch = normalizedSearch
        ? [
            student.name,
            student.prn,
            student.rollNumber,
            student.studentPhone,
            student.parentPhone,
            student.alternateParentPhone,
            student.email,
          ]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalizedSearch))
        : true;

      return matchesDivisionScope && matchesSearch;
    });
  }, [searchTerm, selectedDivision, selectedYear, students, classes]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  const startEdit = (student: Student) => {
    setEditingStudentId(student.id);
    setEditForm({ ...student });
  };

  const cancelEdit = () => {
    setEditingStudentId(null);
    setEditForm(null);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editForm) {
      return;
    }

    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  };

  const handleEditYearChange = (value: string) => {
    if (!editForm) {
      return;
    }

    setEditForm({ ...editForm, year: value as Student["year"] });
  };

  const saveStudent = () => {
    if (!editingStudentId || !editForm) {
      return;
    }

    if (
      editForm.studentPhone.trim() &&
      editForm.studentPhone.trim() === editForm.parentPhone.trim()
    ) {
      window.alert("Student phone and parent phone must be different");
      return;
    }

    const duplicatePrn = students.some(
      (student) =>
        student.id !== editingStudentId &&
        student.prn.trim().toLowerCase() === editForm.prn.trim().toLowerCase(),
    );
    if (duplicatePrn) {
      window.alert("PRN number already exists");
      return;
    }

    const duplicateRoll = editForm.rollNumber.trim()
      ? students.some(
          (student) =>
            student.id !== editingStudentId &&
            student.rollNumber.trim().toLowerCase() ===
              editForm.rollNumber.trim().toLowerCase(),
        )
      : false;

    if (duplicateRoll) {
      window.alert("Roll number already exists");
      return;
    }

    updateStudent(editingStudentId, {
      ...editForm,
      className: [editForm.year, editForm.division.trim()].filter(Boolean).join(" - ") || editForm.year,
      division: editForm.division.trim(),
      email: editForm.email.trim(),
      name: editForm.name.trim(),
      prn: editForm.prn.trim(),
      rollNumber: editForm.rollNumber.trim(),
      studentPhone: editForm.studentPhone.trim(),
      parentPhone: editForm.parentPhone.trim(),
      alternateParentPhone: editForm.alternateParentPhone.trim(),
    });
    cancelEdit();
  };

  const handleDelete = (studentId: string) => {
    const shouldDelete = window.confirm("Delete this student record?");
    if (shouldDelete) {
      deleteStudent(studentId);
      if (editingStudentId === studentId) {
        cancelEdit();
      }
    }
  };

  if (!isLoggedIn) {
    return null;
  }

  return (
    <PortalLayout
      role="admin"
      title="Student Management"
      onLogout={handleLogout}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Manage Students</h2>
            <p className="text-gray-600 mt-1">
              View all enrolled students and their information
            </p>
          </div>

          {/* Filters */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Student Filters</CardTitle>
              <CardDescription>Filter by year and existing divisions</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search by name, PRN, roll number, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <Select
                  value={selectedYear}
                  onValueChange={(value) => {
                    setSelectedYear(value as Student["year"] | "all");
                    setSelectedDivision(DIVISION_FILTER_ALL);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by year..." />
                  </SelectTrigger>
                  <SelectContent>
                    {YEAR_OPTIONS.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year === "all" ? "All Years" : year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <Select value={selectedDivision} onValueChange={setSelectedDivision}>
                  <SelectTrigger disabled={divisionOptions.length === 0}>
                    <SelectValue placeholder="Filter by division..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DIVISION_FILTER_ALL}>All Divisions</SelectItem>
                    {divisionOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedYear("all");
                    setSelectedDivision(DIVISION_FILTER_ALL);
                    setSearchTerm("");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
              {divisionOptions.length === 0 && (
                <p className="mt-3 text-sm text-gray-500">No divisions created yet</p>
              )}
            </CardContent>
          </Card>

          {/* Students Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Students ({filteredStudents.length})</CardTitle>
                  <CardDescription>All student signup data from localStorage</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">
                    {searchTerm || selectedYear !== "all" || selectedDivision !== DIVISION_FILTER_ALL
                      ? "No students found matching your criteria"
                      : "No students registered yet"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Name
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          PRN
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Year / Division
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Phones
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Roll
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{student.name}</p>
                              <p className="text-xs text-gray-600">{student.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                              {student.prn}
                            </code>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline">
                              {student.division ? `${student.year} - ${student.division}` : student.year}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            <div>{student.studentPhone || "-"}</div>
                            <div className="text-xs text-gray-500">Parent: {student.parentPhone || "-"}</div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {student.rollNumber || "-"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => startEdit(student)}
                              >
                                <Pencil className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDelete(student.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </Button>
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

          {editForm && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Edit Student</CardTitle>
                <CardDescription>Update the selected student record</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input name="name" value={editForm.name} onChange={handleEditChange} placeholder="Full name" />
                  <Input name="email" value={editForm.email} onChange={handleEditChange} placeholder="Email / Username" />
                  <Input name="prn" value={editForm.prn} onChange={handleEditChange} placeholder="PRN Number" />
                  <Input name="rollNumber" value={editForm.rollNumber} onChange={handleEditChange} placeholder="Roll Number" />
                  <Input name="studentPhone" value={editForm.studentPhone} onChange={handleEditChange} placeholder="Student Phone" />
                  <Input name="parentPhone" value={editForm.parentPhone} onChange={handleEditChange} placeholder="Parent Phone" />
                  <Input
                    name="alternateParentPhone"
                    value={editForm.alternateParentPhone}
                    onChange={handleEditChange}
                    placeholder="Alternate Parent Phone"
                  />
                  <Input name="dateOfBirth" type="date" value={editForm.dateOfBirth} onChange={handleEditChange} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select value={editForm.year} onValueChange={handleEditYearChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {YEAR_OPTIONS.filter((year) => year !== "all").map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    name="division"
                    value={editForm.division}
                    onChange={handleEditChange}
                    placeholder="Division"
                  />
                </div>

                <div className="flex gap-3">
                  <Button onClick={saveStudent} className="bg-primary hover:bg-primary/90">
                    Save Changes
                  </Button>
                  <Button variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
    </PortalLayout>
  );
}
