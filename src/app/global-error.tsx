"use client";

import { useEffect } from "react";
import "./globals.css";

// Last resort: the root layout itself crashed, so this renders its own page
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background text-foreground">
        <div className="flex flex-col items-center justify-center min-h-screen text-center space-y-6 px-4">
          <h1 className="text-3xl font-semibold">Something went wrong</h1>
          <p className="max-w-md">The application could not be shown. Please try again.</p>
          <button
            type="button"
            onClick={reset}
            className="h-9 px-4 rounded-md border border-border hover:bg-muted text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
