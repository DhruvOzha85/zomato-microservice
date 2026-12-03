import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Button } from "@/components/ui/Primitives";

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">404</span>
        <h1 className="mt-2 font-editorial text-5xl sm:text-6xl text-[#28232d]">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#5a5260]">
          The route you requested doesn&apos;t exist on this platform.
        </p>
        <Link to="/" className="mt-6">
          <Button variant="coral">
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Button>
        </Link>
      </div>
    </PublicLayout>
  );
}
