import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/context/AppContext";
import PortalLayout from "@/components/PortalLayout";

export default function LeaveRequests() {
  const navigate = useNavigate();
  const { leaveRequests, approveLeave, denyLeave, getClassById } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "denied">(
    "pending"
  );
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    leaveId?: string;
    action?: "approve" | "deny";
  }>({ isOpen: false });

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

  const handleApprove = (leaveId: string) => {
    setConfirmDialog({ isOpen: true, leaveId, action: "approve" });
  };

  const handleDeny = (leaveId: string) => {
    setConfirmDialog({ isOpen: true, leaveId, action: "deny" });
  };

  const confirmAction = () => {
    if (confirmDialog.leaveId && confirmDialog.action) {
      if (confirmDialog.action === "approve") {
        approveLeave(confirmDialog.leaveId);
      } else {
        denyLeave(confirmDialog.leaveId);
      }
    }
    setConfirmDialog({ isOpen: false });
  };

  const filteredLeaves =
    filterStatus === "all"
      ? leaveRequests
      : leaveRequests.filter((l) => l.status === filterStatus);

  if (!isLoggedIn) {
    return null;
  }

  const stats = {
    pending: leaveRequests.filter((l) => l.status === "pending").length,
    approved: leaveRequests.filter((l) => l.status === "approved").length,
    denied: leaveRequests.filter((l) => l.status === "denied").length,
  };

  return (
    <>
      <PortalLayout
        role="admin"
        title="Leave Requests"
        onLogout={handleLogout}
        rightContent={
          <button className="p-2 hover:bg-gray-100 rounded-lg relative">
            <Bell size={20} className="text-gray-600" />
            {stats.pending > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
        }
      >
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Leave Requests</h2>
            <p className="text-gray-600 mt-1">
              Review and approve/deny student leave requests
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Pending Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{stats.pending}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Approved
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Denied
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{stats.denied}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-8">
            {(
              ["all", "pending", "approved", "denied"] as const
            ).map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                onClick={() => setFilterStatus(status)}
                className={
                  filterStatus === status ? "bg-primary hover:bg-primary/90" : ""
                }
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
                {status !== "all" && (
                  <span className="ml-2 text-xs">
                    (
                    {status === "pending"
                      ? stats.pending
                      : status === "approved"
                      ? stats.approved
                      : stats.denied}
                    )
                  </span>
                )}
              </Button>
            ))}
          </div>

          {/* Leave Requests List */}
          {filteredLeaves.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  No {filterStatus === "all" ? "" : filterStatus} leave requests
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredLeaves.map((leave) => (
                <Card key={leave.id}>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div>
                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-1">Student Name</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {leave.studentName}
                          </p>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-1">Class</p>
                          <p className="text-gray-900">{leave.className}</p>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-1">Reason</p>
                          <p className="text-gray-900">{leave.description}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">Parent Phone</p>
                          <p className="text-gray-900 font-mono">{leave.parentPhone}</p>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div>
                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-1">Date Applied</p>
                          <p className="text-gray-900">
                            {new Date(leave.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>

                        <div className="mb-6">
                          <p className="text-sm text-gray-600 mb-1">Status</p>
                          <Badge
                            variant={
                              leave.status === "approved"
                                ? "default"
                                : leave.status === "denied"
                                ? "destructive"
                                : "secondary"
                            }
                            className={
                              leave.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : leave.status === "denied"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }
                          >
                            {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                          </Badge>
                        </div>

                        {leave.status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleApprove(leave.id)}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleDeny(leave.id)}
                              className="flex-1 bg-red-600 hover:bg-red-700"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Deny
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
      </PortalLayout>
      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialog.isOpen} onOpenChange={(isOpen) => {
        setConfirmDialog({ isOpen });
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action === "approve" ? "Approve Leave Request?" : "Deny Leave Request?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.action === "approve"
                ? "The student will be notified that their leave request has been approved."
                : "The student will be notified that their leave request has been denied."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAction} className={confirmDialog.action === "approve" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}>
              {confirmDialog.action === "approve" ? "Approve" : "Deny"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
