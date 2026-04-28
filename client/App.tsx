import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ClassManagement from "./pages/admin/ClassManagement";
import StudentManagement from "./pages/admin/StudentManagement";
import TeacherManagement from "./pages/admin/TeacherManagement";
import LeaveRequests from "./pages/admin/LeaveRequests";
import AttendanceReports from "./pages/admin/AttendanceReports";

// Teacher Pages
import TeacherLogin from "./pages/teacher/TeacherLogin";
import TeacherSignup from "./pages/teacher/TeacherSignup";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import MyClasses from "./pages/teacher/MyClasses";
import ClassAttendance from "./pages/teacher/ClassAttendance";
import AttendanceHistory from "./pages/teacher/AttendanceHistory";
import ProtectedPortalPlaceholder from "./components/ProtectedPortalPlaceholder";

// Student Pages
import StudentLogin from "./pages/student/StudentLogin";
import StudentSignup from "./pages/student/StudentSignup";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentAttendanceDetails from "./pages/student/AttendanceDetails";
import ApplyLeave from "./pages/student/ApplyLeave";
import LeaveStatus from "./pages/student/LeaveStatus";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/classes" element={<ClassManagement />} />
            <Route path="/admin/students" element={<StudentManagement />} />
            <Route path="/admin/teachers" element={<TeacherManagement />} />
            <Route path="/admin/leave-requests" element={<LeaveRequests />} />
            <Route path="/admin/attendance-reports" element={<AttendanceReports />} />
            <Route
              path="/admin/notices"
              element={
                <ProtectedPortalPlaceholder
                  role="admin"
                  title="Admin Notices"
                  description="This section is ready for institution-wide announcements and admin communication."
                />
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedPortalPlaceholder
                  role="admin"
                  title="Admin Settings"
                  description="This section is reserved for portal preferences and system-level admin settings."
                />
              }
            />

            {/* Teacher Routes */}
            <Route path="/teacher/login" element={<TeacherLogin />} />
            <Route path="/teacher/signup" element={<TeacherSignup />} />
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/my-classes" element={<MyClasses />} />
            <Route path="/teacher/class-attendance/:classId" element={<ClassAttendance />} />
            <Route path="/teacher/attendance-history" element={<AttendanceHistory />} />
            <Route
              path="/teacher/profile"
              element={
                <ProtectedPortalPlaceholder
                  role="teacher"
                  title="Teacher Profile"
                  description="This section is ready for personal profile details and account information."
                />
              }
            />
            <Route
              path="/teacher/settings"
              element={
                <ProtectedPortalPlaceholder
                  role="teacher"
                  title="Teacher Settings"
                  description="This section is ready for teacher-specific preferences and account settings."
                />
              }
            />

            {/* Student Routes */}
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/student/signup" element={<StudentSignup />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/attendance-details" element={<StudentAttendanceDetails />} />
            <Route path="/student/apply-leave" element={<ApplyLeave />} />
            <Route path="/student/leave-status" element={<LeaveStatus />} />
            <Route
              path="/student/profile"
              element={
                <ProtectedPortalPlaceholder
                  role="student"
                  title="Student Profile"
                  description="This section is ready for student profile details and personal account information."
                />
              }
            />
            <Route
              path="/student/results"
              element={
                <ProtectedPortalPlaceholder
                  role="student"
                  title="Student Results"
                  description="This section is ready for academic results, grade summaries, and performance insights."
                />
              }
            />
            <Route
              path="/student/notices"
              element={
                <ProtectedPortalPlaceholder
                  role="student"
                  title="Student Notices"
                  description="This section is ready for notices, announcements, and student updates."
                />
              }
            />
            <Route
              path="/student/settings"
              element={
                <ProtectedPortalPlaceholder
                  role="student"
                  title="Student Settings"
                  description="This section is ready for student account and portal settings."
                />
              }
            />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
