import { Link, useLocation } from "react-router-dom";
import { BookOpen, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { portalNavigation, type PortalRole } from "@/lib/portal-navigation";

interface SidebarProps {
  role: PortalRole;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogout: () => void;
}

export default function Sidebar({ role, open, onOpenChange, onLogout }: SidebarProps) {
  const location = useLocation();
  const items = portalNavigation[role];

  const isItemActive = (href: string, matchMode: "exact" | "startsWith" = "exact") => {
    if (matchMode === "startsWith") {
      return location.pathname.startsWith(href);
    }

    return location.pathname === href;
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[75vw] max-w-[250px] bg-primary text-white p-0 border-r border-primary/20"
      >
        <SheetTitle className="sr-only">{role} navigation menu</SheetTitle>
        <div className="h-full flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-primary/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <span className="font-bold text-lg">EduTrack</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="text-white hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
              <span className="sr-only">Close sidebar</span>
            </Button>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {items.map((item) => {
              const active = isItemActive(item.href, item.matchMode);

              return (
                <Link key={`${item.label}-${item.href}`} to={item.href} onClick={() => onOpenChange(false)}>
                  <button
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                      active
                        ? "bg-white text-primary"
                        : "text-white/80 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <item.icon className="w-5 h-5 shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                  </button>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-primary/20">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-white/80 hover:bg-white/10 hover:text-white rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
