import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BookOpen, AlertCircle, CheckCircle2 } from "lucide-react";
import { Student, useApp } from "@/context/AppContext";

const YEAR_OPTIONS: Student["year"][] = [
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year",
];

export default function StudentSignup() {
  const navigate = useNavigate();
  const { addStudent, getStudentByEmail, students } = useApp();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentPhone: "",
    parentPhone: "",
    alternateParentPhone: "",
    dateOfBirth: "",
    prn: "",
    rollNumber: "",
    year: "First Year" as Student["year"],
    division: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Full name is required");
      return false;
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      setError("Valid email is required");
      return false;
    }
    if (getStudentByEmail(formData.email)) {
      setError("Email already registered");
      return false;
    }
    if (!formData.studentPhone.trim() || formData.studentPhone.length < 10) {
      setError("Valid student phone number is required");
      return false;
    }
    if (!formData.parentPhone.trim() || formData.parentPhone.length < 10) {
      setError("Valid parent phone number is required");
      return false;
    }
    if (formData.studentPhone.trim() === formData.parentPhone.trim()) {
      setError("Student phone and parent phone must be different");
      return false;
    }
    if (!formData.dateOfBirth) {
      setError("Date of birth is required");
      return false;
    }
    if (!formData.prn.trim()) {
      setError("PRN number is required");
      return false;
    }
    if (
      students.some(
        (student) =>
          student.prn.trim().toLowerCase() === formData.prn.trim().toLowerCase(),
      )
    ) {
      setError("PRN number already exists");
      return false;
    }
    if (
      formData.rollNumber.trim() &&
      students.some(
        (student) =>
          student.rollNumber.trim().toLowerCase() ===
          formData.rollNumber.trim().toLowerCase(),
      )
    ) {
      setError("Roll number already exists");
      return false;
    }
    if (!formData.password || formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      try {
        const className = [formData.year, formData.division.trim()]
          .filter(Boolean)
          .join(" - ");

        addStudent({
          name: formData.name,
          email: formData.email,
          prn: formData.prn,
          rollNumber: formData.rollNumber,
          year: formData.year,
          division: formData.division.trim(),
          studentPhone: formData.studentPhone,
          parentPhone: formData.parentPhone,
          alternateParentPhone: formData.alternateParentPhone,
          dateOfBirth: formData.dateOfBirth,
          createdAt: new Date().toISOString(),
          classId: "",
          className: className || formData.year,
          attendancePercentage: 0,
          password: formData.password,
        });

        setSuccess(true);
        localStorage.setItem("studentLoggedIn", "true");
        localStorage.setItem("studentEmail", formData.email);

        // Redirect after success
        setTimeout(() => {
          navigate("/student/dashboard");
        }, 1500);
      } catch (err) {
        setError("An error occurred during signup");
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-12 px-4">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">EduTrack</h1>
          <p className="text-gray-600 mt-2">Student Portal</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create Student Account</CardTitle>
            <CardDescription>
              Fill in your details to register for the attendance system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success && (
              <Alert className="mb-6 bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Signup successful! Redirecting to dashboard...
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Full Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Full Name *</label>
                  <Input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Email Address *</label>
                  <Input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Phone Numbers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Student Phone Number *
                  </label>
                  <Input
                    type="tel"
                    name="studentPhone"
                    placeholder="10-digit phone number"
                    value={formData.studentPhone}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Parent Phone Number *
                  </label>
                  <Input
                    type="tel"
                    name="parentPhone"
                    placeholder="10-digit phone number"
                    value={formData.parentPhone}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Alternate Parent Phone
                  </label>
                  <Input
                    type="tel"
                    name="alternateParentPhone"
                    placeholder="Optional alternate number"
                    value={formData.alternateParentPhone}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* DOB, PRN and Roll */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Date of Birth *</label>
                  <Input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">PRN Number *</label>
                  <Input
                    type="text"
                    name="prn"
                    placeholder="e.g., PRN001"
                    value={formData.prn}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Roll Number</label>
                  <Input
                    type="text"
                    name="rollNumber"
                    placeholder="e.g., 24"
                    value={formData.rollNumber}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Year and Division */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Year *</label>
                  <Select value={formData.year} onValueChange={handleYearChange}>
                    <SelectTrigger disabled={isLoading}>
                      <SelectValue placeholder="Select your year" />
                    </SelectTrigger>
                    <SelectContent>
                      {YEAR_OPTIONS.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Division</label>
                  <Input
                    type="text"
                    name="division"
                    placeholder="Optional division"
                    value={formData.division}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Password *</label>
                  <Input
                    type="password"
                    name="password"
                    placeholder="Enter password (min 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Confirm Password *
                  </label>
                  <Input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isLoading}
              >
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/student/login" className="text-primary hover:underline">
                Login here
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-gray-600">
          <Link to="/" className="text-primary hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
