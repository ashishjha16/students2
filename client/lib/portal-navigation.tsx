import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpenCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  User,
  Users,
} from "lucide-react";

export type PortalRole = "admin" | "student" | "teacher";

export interface PortalNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchMode?: "exact" | "startsWith";
}

export const portalNavigation: Record<PortalRole, PortalNavItem[]> = {
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Classes", href: "/admin/classes", icon: GraduationCap },
    { label: "Students", href: "/admin/students", icon: Users, matchMode: "startsWith" },
    { label: "Teachers", href: "/admin/teachers", icon: BookOpenCheck, matchMode: "startsWith" },
    { label: "Attendance", href: "/admin/attendance-reports", icon: ClipboardList },
    { label: "Leave Requests", href: "/admin/leave-requests", icon: FileText },
    { label: "Notices", href: "/admin/notices", icon: Bell },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  student: [
    { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "Profile", href: "/student/profile", icon: User },
    { label: "Attendance", href: "/student/attendance-details", icon: ClipboardList },
    { label: "Apply Leave", href: "/student/apply-leave", icon: FileText },
    { label: "Leave Status", href: "/student/leave-status", icon: Bell },
    { label: "Results", href: "/student/results", icon: BarChart3 },
    { label: "Notices", href: "/student/notices", icon: BookOpenCheck },
    { label: "Settings", href: "/student/settings", icon: Settings },
  ],
  teacher: [
    { label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
    { label: "My Class", href: "/teacher/my-classes", icon: GraduationCap },
    { label: "Result", href: "/teacher/result", icon: NotebookPen },
    { label: "Take Attendance", href: "/teacher/my-classes", icon: ClipboardList },
    { label: "Reports", href: "/teacher/attendance-history", icon: BarChart3 },
    { label: "Notices", href: "/teacher/notices", icon: Bell },
    { label: "Profile", href: "/teacher/profile", icon: User },
    { label: "Settings", href: "/teacher/settings", icon: Settings },
  ],
};
