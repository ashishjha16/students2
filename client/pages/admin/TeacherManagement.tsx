import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Bell,
  GraduationCap,
  Pencil,
  Trash2,
} from "lucide-react";
import { Teacher, useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function TeacherManagement() {
  const navigate = useNavigate();
  const { teachers, updateTeacher, deleteTeacher } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Teacher, "id"> | null>(null);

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

  const startEdit = (teacher: Teacher) => {
    setEditingTeacherId(teacher.id);
    setEditForm({ ...teacher });
  };

  const cancelEdit = () => {
    setEditingTeacherId(null);
    setEditForm(null);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editForm) {
      return;
    }

    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  };

  const saveTeacher = () => {
    if (!editingTeacherId || !editForm) {
      return;
    }

    const duplicateEmail = teachers.some(
      (teacher) =>
        teacher.id !== editingTeacherId &&
        teacher.email.trim().toLowerCase() === editForm.email.trim().toLowerCase(),
    );
    if (duplicateEmail) {
      window.alert("Email already exists");
      return;
    }

    updateTeacher(editingTeacherId, {
      ...editForm,
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
      subject: editForm.subject.trim(),
      qualification: editForm.qualification.trim(),
      experience: editForm.experience.trim(),
    });
    cancelEdit();
  };

  const handleDelete = (teacherId: string) => {
    const shouldDelete = window.confirm("Delete this teacher record?");
    if (shouldDelete) {
      deleteTeacher(teacherId);
      if (editingTeacherId === teacherId) {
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
      title="Teacher Management"
      onLogout={handleLogout}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          <Card>
            <CardHeader>
              <CardTitle>Teachers ({teachers.length})</CardTitle>
              <CardDescription>All teacher signup data from localStorage</CardDescription>
            </CardHeader>
            <CardContent>
              {teachers.length === 0 ? (
                <div className="text-center py-12">
                  <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No teachers registered yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Teacher</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Subject</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Qualification</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Experience</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teachers.map((teacher) => (
                        <tr key={teacher.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{teacher.name}</p>
                              <p className="text-xs text-gray-600">{teacher.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{teacher.phone}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{teacher.subject}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{teacher.qualification}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{teacher.experience}</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => startEdit(teacher)}>
                                <Pencil className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDelete(teacher.id)}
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
                <CardTitle>Edit Teacher</CardTitle>
                <CardDescription>Update the selected teacher record</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input name="name" value={editForm.name} onChange={handleEditChange} placeholder="Teacher name" />
                  <Input name="email" value={editForm.email} onChange={handleEditChange} placeholder="Email / Username" />
                  <Input name="phone" value={editForm.phone} onChange={handleEditChange} placeholder="Phone" />
                  <Input name="subject" value={editForm.subject} onChange={handleEditChange} placeholder="Subject" />
                  <Input
                    name="qualification"
                    value={editForm.qualification}
                    onChange={handleEditChange}
                    placeholder="Qualification"
                  />
                  <Input
                    name="experience"
                    value={editForm.experience}
                    onChange={handleEditChange}
                    placeholder="Experience"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="password"
                    name="password"
                    value={editForm.password}
                    onChange={handleEditChange}
                    placeholder="Password"
                  />
                </div>

                <div className="flex gap-3">
                  <Button onClick={saveTeacher} className="bg-primary hover:bg-primary/90">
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
