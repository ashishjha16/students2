import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function LeaveStatus() {
  const navigate = useNavigate();
  const { getStudentByEmail, leaveRequests } = useApp();
  const [student, setStudent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    setIsLoading(false);
  }, [navigate, getStudentByEmail]);

  if (isLoading || !student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const myLeaves = leaveRequests.filter((l) => l.studentId === student.id);
  const approvedLeaves = myLeaves.filter((l) => l.status === "approved");
  const deniedLeaves = myLeaves.filter((l) => l.status === "denied");
  const pendingLeaves = myLeaves.filter((l) => l.status === "pending");

  return (
    <PortalLayout
      role="student"
      title="Leave Status"
      onLogout={() => {
        localStorage.removeItem("studentLoggedIn");
        localStorage.removeItem("studentEmail");
        navigate("/student/login");
      }}
      rightContent={
        <button className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Pending Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{pendingLeaves.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Approved Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{approvedLeaves.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Denied Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{deniedLeaves.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Pending Requests */}
          {pendingLeaves.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Pending Leave Requests</CardTitle>
                <CardDescription>Awaiting admin approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="border border-orange-200 bg-orange-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-orange-600" />
                            <p className="font-semibold text-gray-900">{leave.description}</p>
                          </div>
                          <p className="text-sm text-gray-600">
                            Applied on {new Date(leave.date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className="bg-orange-200 text-orange-800">Pending</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Approved Requests */}
          {approvedLeaves.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Approved Leave Requests</CardTitle>
                <CardDescription>Your approved leaves</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {approvedLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="border border-green-200 bg-green-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <p className="font-semibold text-gray-900">{leave.description}</p>
                          </div>
                          <p className="text-sm text-gray-600">
                            Applied on {new Date(leave.date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className="bg-green-200 text-green-800">Approved</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Denied Requests */}
          {deniedLeaves.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Denied Leave Requests</CardTitle>
                <CardDescription>Your rejected leave requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {deniedLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="border border-red-200 bg-red-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <p className="font-semibold text-gray-900">{leave.description}</p>
                          </div>
                          <p className="text-sm text-gray-600">
                            Applied on {new Date(leave.date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className="bg-red-200 text-red-800">Denied</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* No Leaves */}
          {myLeaves.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  You haven't applied for any leave yet.
                </p>
                <Button
                  onClick={() => navigate("/student/apply-leave")}
                  className="mt-4 bg-primary hover:bg-primary/90"
                >
                  Apply for Leave
                </Button>
              </CardContent>
            </Card>
          )}
    </PortalLayout>
  );
}
