import { useState } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import type { PortalRole } from "@/lib/portal-navigation";

interface PortalLayoutProps {
  role: PortalRole;
  title: string;
  onLogout: () => void;
  rightContent?: React.ReactNode;
  children: React.ReactNode;
}

export default function PortalLayout({
  role,
  title,
  onLogout,
  rightContent,
  children,
}: PortalLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        role={role}
        open={isSidebarOpen}
        onOpenChange={setIsSidebarOpen}
        onLogout={onLogout}
      />
      <div className="min-h-screen flex flex-col">
        <Header
          title={title}
          onMenuClick={() => setIsSidebarOpen(true)}
          rightContent={rightContent}
        />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
