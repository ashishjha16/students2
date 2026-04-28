import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BookOpen, Bell, CheckCircle2, AlertCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function ApplyLeave() {
  const navigate = useNavigate();
  const { getStudentByEmail, applyLeave } = useApp();
  const [student, setStudent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    description: "",
    parentPhone: "",
  });

  useEffect(() => {
    const email = localStorage.getItem("studentEmail");
    const isLoggedIn = localStorage.getItem("studentLoggedIn");

    if (!isLoggedIn || !email) {
      navigate("/student/login");
      return;
    }

    const studentData = getStudentByEmail(email);
    if (!studentData) {
      navigate("/student/login");
      return;
    }

    setStudent(studentData);
    setFormData((prev) => ({
      ...prev,
      parentPhone: studentData.parentPhone,
    }));
    setIsLoading(false);
  }, [navigate, getStudentByEmail]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.description.trim()) {
      setError("Please provide a reason for your leave");
      return;
    }

    if (!formData.parentPhone.trim() || formData.parentPhone.length < 10) {
      setError("Please provide a valid parent phone number");
      return;
    }

    setIsSubmitting(true);

    try {
      applyLeave({
        studentId: student.id,
        studentName: student.name,
        classId: student.classId,
        className: student.className,
        description: formData.description,
        parentPhone: formData.parentPhone,
        date: new Date().toISOString().split("T")[0],
        status: "pending",
      });

      setSuccess(true);
      setFormData({ description: "", parentPhone: student.parentPhone });

      setTimeout(() => {
        navigate("/student/leave-status");
      }, 2000);
    } catch (err) {
      setError("Failed to submit leave request. Please try again.");
    }

    setIsSubmitting(false);
  };

  if (isLoading || !student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <PortalLayout
      role="student"
      title="Apply for Leave"
      onLogout={() => {
        localStorage.removeItem("studentLoggedIn");
        localStorage.removeItem("studentEmail");
        navigate("/student/login");
      }}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
      }
    >
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Submit Leave Request</CardTitle>
                <CardDescription>
                  Apply for leave by providing the reason and parent contact information
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                      Leave request submitted successfully! Redirecting...
                    </AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Student Info Display */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Student Name</p>
                      <p className="font-semibold text-gray-900">{student.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Class</p>
                      <p className="font-semibold text-gray-900">{student.className}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">PRN Number</p>
                      <p className="font-semibold text-gray-900">{student.prn}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Submission Date</p>
                      <p className="font-semibold text-gray-900">
                        {new Date().toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Leave Description */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Reason for Leave *
                    </label>
                    <Textarea
                      name="description"
                      placeholder="e.g., Medical appointment, Family emergency, etc."
                      value={formData.description}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      rows={5}
                      className="resize-none"
                    />
                  </div>

                  {/* Parent Phone */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Parent Phone Number *
                    </label>
                    <Input
                      type="tel"
                      name="parentPhone"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    />
                    <p className="text-xs text-gray-500">
                      This will be used to contact your parents regarding this leave request
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Leave Request"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-base">How Leave Approval Works</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">1.</span>
                    <span>Submit your leave request with a reason</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">2.</span>
                    <span>Your admin will review the request</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">3.</span>
                    <span>You'll be notified of approval or denial</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">4.</span>
                    <span>Check your Leave Status page for updates</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
    </PortalLayout>
  );
}
