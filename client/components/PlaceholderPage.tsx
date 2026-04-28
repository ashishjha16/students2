import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Zap } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
  backLink?: string;
  backLabel?: string;
}

export default function PlaceholderPage({
  title,
  description,
  backLink = "/",
  backLabel = "Back to Home",
}: PlaceholderPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Zap className="w-8 h-8 text-primary" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">{title}</h1>
        <p className="text-gray-600 mb-8">{description}</p>

        <Link to={backLink}>
          <Button className="bg-primary hover:bg-primary/90 inline-flex items-center gap-2">
            <ArrowLeft size={18} />
            {backLabel}
          </Button>
        </Link>
      </div>
    </div>
  );
}
