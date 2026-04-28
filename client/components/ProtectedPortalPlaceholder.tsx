import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PortalPlaceholder from "@/components/PortalPlaceholder";
import type { PortalRole } from "@/lib/portal-navigation";

interface ProtectedPortalPlaceholderProps {
  role: PortalRole;
  title: string;
  description: string;
}

const loginKeys: Record<PortalRole, { loggedIn: string; redirect: string; email?: string }> = {
  admin: { loggedIn: "adminLoggedIn", redirect: "/admin/login" },
  student: { loggedIn: "studentLoggedIn", email: "studentEmail", redirect: "/student/login" },
  teacher: { loggedIn: "teacherLoggedIn", email: "teacherEmail", redirect: "/teacher/login" },
};

export default function ProtectedPortalPlaceholder({
  role,
  title,
  description,
}: ProtectedPortalPlaceholderProps) {
  const navigate = useNavigate();
  const loginConfig = loginKeys[role];

  useEffect(() => {
    const isLoggedIn = localStorage.getItem(loginConfig.loggedIn);
    const identity = loginConfig.email ? localStorage.getItem(loginConfig.email) : true;

    if (!isLoggedIn || !identity) {
      navigate(loginConfig.redirect);
    }
  }, [loginConfig, navigate]);

  const handleLogout = () => {
    localStorage.removeItem(loginConfig.loggedIn);
    if (loginConfig.email) {
      localStorage.removeItem(loginConfig.email);
    }
    navigate(loginConfig.redirect);
  };

  if (!localStorage.getItem(loginConfig.loggedIn)) {
    return null;
  }

  return (
    <PortalPlaceholder
      role={role}
      title={title}
      description={description}
      onLogout={handleLogout}
    />
  );
}
