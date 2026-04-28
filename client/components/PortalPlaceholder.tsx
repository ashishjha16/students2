import PortalLayout from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PortalRole } from "@/lib/portal-navigation";

interface PortalPlaceholderProps {
  role: PortalRole;
  title: string;
  description: string;
  onLogout: () => void;
}

export default function PortalPlaceholder({
  role,
  title,
  description,
  onLogout,
}: PortalPlaceholderProps) {
  return (
    <PortalLayout role={role} title={title} onLogout={onLogout}>
      <div className="max-w-3xl mx-auto py-10">
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              This page uses the same shared portal navigation and keeps the existing system ready for future features.
            </p>
            <Button className="bg-primary hover:bg-primary/90" disabled>
              Coming Soon
            </Button>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
