import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import PortalLayout from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useApp, type NoticeAudience } from "@/context/AppContext";
import NoticeCard from "@/components/NoticeCard";

const ACCEPT = ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg";

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
]);

export default function AdminNotices() {
  const navigate = useNavigate();
  const { notices, addNotice, deleteNotice } = useApp();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState<NoticeAudience>("students");
  const [fileError, setFileError] = useState("");
  const [pendingFile, setPendingFile] = useState<{
    fileName: string;
    mimeType: string;
    dataUrl: string;
  } | null>(null);

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!adminLoggedIn) {
      navigate("/admin/login");
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  const handleFile = (fileList: FileList | null) => {
    setFileError("");
    setPendingFile(null);
    const file = fileList?.[0];
    if (!file) {
      return;
    }
    const mime = file.type || "application/octet-stream";
    if (!ALLOWED_MIME.has(mime)) {
      setFileError("Only PDF, PNG, JPG, or JPEG files are allowed.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFileError("Please choose a file under 4 MB for this prototype.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        setFileError("Could not read file.");
        return;
      }
      setPendingFile({
        fileName: file.name,
        mimeType: mime,
        dataUrl: result,
      });
    };
    reader.onerror = () => setFileError("Could not read file.");
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      window.alert("Title and description are required.");
      return;
    }
    addNotice({
      title: title.trim(),
      description: description.trim(),
      audience,
      attachment: pendingFile,
    });
    setTitle("");
    setDescription("");
    setAudience("students");
    setPendingFile(null);
    setFileError("");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  if (!isLoggedIn) {
    return null;
  }

  const sorted = [...notices].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <PortalLayout
      role="admin"
      title="Notices"
      onLogout={handleLogout}
      rightContent={
        <button type="button" className="p-2 hover:bg-gray-100 rounded-lg relative">
          <Bell size={20} className="text-gray-600" />
        </button>
      }
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Notices</h2>
          <p className="text-gray-600 mt-1">
            Publish announcements for students, teachers, or both. Files are stored locally in this
            prototype (localStorage).
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create notice</CardTitle>
            <CardDescription>Add a title, description, audience, and an optional attachment.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="notice-title">
                  Title *
                </label>
                <Input
                  id="notice-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Holiday schedule"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="notice-desc">
                  Description *
                </label>
                <Textarea
                  id="notice-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Details for your audience..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="notice-audience">
                  Target audience *
                </label>
                <Select value={audience} onValueChange={(v) => setAudience(v as NoticeAudience)}>
                  <SelectTrigger id="notice-audience">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="students">Students</SelectItem>
                    <SelectItem value="teachers">Teachers</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="notice-file">
                  Attachment (PDF or image)
                </label>
                <Input
                  id="notice-file"
                  type="file"
                  accept={ACCEPT}
                  onChange={(e) => handleFile(e.target.files)}
                />
                {fileError && (
                  <Alert variant="destructive">
                    <AlertDescription>{fileError}</AlertDescription>
                  </Alert>
                )}
                {pendingFile && (
                  <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
                    Ready to save: {pendingFile.fileName} ({pendingFile.mimeType})
                  </div>
                )}
              </div>
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                Publish notice
              </Button>
            </form>
          </CardContent>
        </Card>

        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Published ({sorted.length})</h3>
          {sorted.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-gray-600">No notices yet.</CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sorted.map((notice) => (
                <NoticeCard
                  key={notice.id}
                  notice={notice}
                  variant="admin"
                  onDelete={(id) => {
                    const ok = window.confirm("Delete this notice?");
                    if (ok) {
                      deleteNotice(id);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
