"use client";

/* The same message when the layout itself fails. It replaces the layout, so it
   brings its own document and styles. */
import { useEffect } from "react";
import { LoadFailure } from "@/components/LoadFailure";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <main>
          <LoadFailure retry={retry} />
        </main>
      </body>
    </html>
  );
}
