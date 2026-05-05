import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BookOpen } from "lucide-react";
import PortalLayout from "@/components/PortalLayout";
import { useApp } from "@/context/AppContext";
import NoticeCard from "@/components/NoticeCard";

export default function StudentNotices() {
  const navigate = useNavigate();
  const { getNoticesForPortal } = useApp();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem("studentLoggedIn");
    const email = localStorage.getItem("studentEmail");
    if (!loggedIn || !email) {
      navigate("/student/login");
      return;
    }
    setReady(true);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("studentLoggedIn");
    localStorage.removeItem("studentEmail");
    navigate("/student/login");
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <BookOpen className="w-12 h-12 text-primary animate-bounce" />
      </div>
    );
  }

  const list = getNoticesForPortal("student").sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <PortalLayout
      role="student"
      title="Notices"
      onLogout={handleLogout}
      rightContent={
        <button type="button" className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Notices &amp; announcements</h2>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Updates posted by your institution for students.
          </p>
        </div>
        {list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center text-gray-600">
            No notices for students right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {list.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} variant="portal" />
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
