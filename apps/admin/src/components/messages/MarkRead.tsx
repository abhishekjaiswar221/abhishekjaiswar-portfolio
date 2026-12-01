"use client";

/* Marks a message read once it is on screen. Doing this while rendering would
   also count a page that was only fetched ahead of time. */
import { startTransition, useEffect } from "react";
import { openMessage } from "@/lib/content/message-actions";

export function MarkRead({ id }: { id: number }) {
  useEffect(() => {
    startTransition(() => openMessage(id));
  }, [id]);

  return null;
}
