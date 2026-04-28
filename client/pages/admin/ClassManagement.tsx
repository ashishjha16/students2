import { useEffect, useState } from "react";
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
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function ClassManagement() {
  const navigate = useNavigate();
  const { classes, addClass, getStudentsByClass } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    year: "First Year" as const,
    division: "",
  });

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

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
      year: value as any,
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
        division: formData.division,
      });

      setSuccess(true);
      setFormData({ year: "First Year", division: "" });

      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      setError("Failed to create class. Please try again.");
    }

    setIsSubmitting(false);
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
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          <div className="max-w-5xl">
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Manage Classes</h2>
              <p className="text-gray-600 mt-1">
                Create and manage classes in your institution
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Create New Class</CardTitle>
                  <CardDescription>Add a new class to the system</CardDescription>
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
                      <label className="text-sm font-medium text-gray-700">Year *</label>
                      <Select value={formData.year} onValueChange={handleYearChange}>
                        <SelectTrigger disabled={isSubmitting}>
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
                      <label className="text-sm font-medium text-gray-700">
                        Division / Class Name *
                      </label>
                      <Input
                        type="text"
                        name="division"
                        placeholder="e.g., Division G"
                        value={formData.division}
                        onChange={handleChange}
                        disabled={isSubmitting}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-primary hover:bg-primary/90"
                      disabled={isSubmitting}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {isSubmitting ? "Creating..." : "Create Class"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Classes List */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>All Classes ({classes.length})</CardTitle>
                    <CardDescription>List of all classes in the system</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {classes.length === 0 ? (
                      <p className="text-center text-gray-600 py-8">
                        No classes created yet. Create one to get started!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {classes.map((cls) => {
                          const studentCount = getStudentsByClass(cls.id).length;
                          return (
                            <Link key={cls.id} to={`/admin/students?classId=${cls.id}`}>
                              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <h4 className="font-semibold text-gray-900">
                                        {cls.year}
                                      </h4>
                                      <p className="text-sm text-gray-600">{cls.division}</p>
                                    </div>
                                    <div className="text-right">
                                      <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm font-semibold text-gray-900">
                                          {studentCount} student{studentCount !== 1 ? 's' : ''}
                                        </span>
                                      </div>
                                      {cls.classTeacherName && (
                                        <p className="text-xs text-gray-500 mt-1">
                                          Teacher: {cls.classTeacherName}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </Link>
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
