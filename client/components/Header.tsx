import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  rightContent?: React.ReactNode;
}

export default function Header({ title, onMenuClick, rightContent }: HeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="shrink-0"
        >
          <Menu size={20} />
          <span className="sr-only">Open sidebar menu</span>
        </Button>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h1>
      </div>
      {rightContent ? <div className="flex items-center gap-4">{rightContent}</div> : null}
    </div>
  );
}
