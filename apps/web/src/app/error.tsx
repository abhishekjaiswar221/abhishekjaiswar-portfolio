"use client";

/* Shown when a page cannot be put together, such as when the database can't be
   reached. */
import { useEffect } from "react";
import { LoadFailure } from "@/components/LoadFailure";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <LoadFailure retry={retry} />;
}
