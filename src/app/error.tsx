"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/app/(common)/(components)/(models)/button";

// Shown when a page crashes while rendering, instead of a blank error screen
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-6 px-4">
      <AlertTriangle className="w-16 h-16 text-main" />
      <h1 className="text-3xl font-semibold text-foreground">Something went wrong</h1>
      <p className="text-main max-w-md">
        This page could not be shown. Please try again. If it keeps happening, contact your administrator.
      </p>
      <Button onClick={reset} className="flex items-center gap-2">
        <RotateCcw className="w-4 h-4" />
        Try Again
      </Button>
    </div>
  );
}
