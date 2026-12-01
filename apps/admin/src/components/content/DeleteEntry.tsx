"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PendingButton } from "./PendingButton";

export function DeleteEntry({
  noun,
  title,
  heading = `Delete “${title}”?`,
  action,
}: {
  noun: string;
  title: string;
  /* for something that is not known by its title alone */
  heading?: string;
  action: () => Promise<void>;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="h-11 sm:h-9">
          Delete {noun}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{heading}</AlertDialogTitle>
          <AlertDialogDescription>
            The {noun} is removed from the database. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 sm:h-9">Keep it</AlertDialogCancel>
          {/* a plain submit button: the dialog stays open until the delete
              has finished and the list takes its place */}
          <form action={action} className="contents">
            <PendingButton
              variant="destructive"
              pendingLabel="Deleting…"
              className="h-11 sm:h-9"
            >
              Delete {noun}
            </PendingButton>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
