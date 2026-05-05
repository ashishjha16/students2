import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Notice } from "@/context/AppContext";
import { Download, ExternalLink, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

function isPdf(mime: string) {
  return mime === "application/pdf";
}

function isImage(mime: string) {
  return mime.startsWith("image/");
}

export interface NoticeCardProps {
  notice: Notice;
  variant: "admin" | "portal";
  onDelete?: (id: string) => void;
  className?: string;
}

export default function NoticeCard({ notice, variant, onDelete, className }: NoticeCardProps) {
  const attachment = notice.attachment;
  const audienceLabel =
    notice.audience === "both"
      ? "Students & Teachers"
      : notice.audience === "students"
        ? "Students"
        : "Teachers";

  const openAttachment = () => {
    if (!attachment?.dataUrl) {
      return;
    }
    if (isPdf(attachment.mimeType)) {
      window.open(attachment.dataUrl, "_blank", "noopener,noreferrer");
      return;
    }
    window.open(attachment.dataUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Card className={cn("overflow-hidden shadow-sm", className)}>
      <CardHeader className="space-y-2 pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle className="text-lg leading-snug break-words">{notice.title}</CardTitle>
            <CardDescription className="mt-1">
              {new Date(notice.createdAt).toLocaleString()}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Badge variant="secondary">{audienceLabel}</Badge>
            {variant === "admin" && onDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-destructive border-destructive/40 hover:bg-destructive/10"
                onClick={() => onDelete(notice.id)}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">{notice.description}</p>

        {attachment && (
          <div className="rounded-lg border border-gray-100 bg-gray-50/80 p-3 space-y-3">
            <p className="text-xs font-medium text-gray-600 truncate" title={attachment.fileName}>
              Attachment: {attachment.fileName}
            </p>
            {isImage(attachment.mimeType) && (
              <div className="rounded-md overflow-hidden border bg-white">
                <img
                  src={attachment.dataUrl}
                  alt={notice.title}
                  className="w-full max-h-64 object-contain"
                />
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" className="bg-primary hover:bg-primary/90" onClick={openAttachment}>
                <ExternalLink className="w-4 h-4 mr-1" />
                View / Download Notice
              </Button>
              {isPdf(attachment.mimeType) && (
                <Button type="button" size="sm" variant="outline" asChild>
                  <a href={attachment.dataUrl} download={attachment.fileName}>
                    <Download className="w-4 h-4 mr-1" />
                    Download PDF
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
