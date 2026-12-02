"use client";

/* The sidebar a list's entries open in. It belongs to the list's layout: the
   page of the list itself shows above the table, and any page under it shows in
   the sidebar, so every entry keeps its own address. */
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function EntryDrawer({
  listHref,
  wide = false,
  children,
}: {
  listHref: string;
  /* room for writing beside its preview */
  wide?: boolean;
  children: React.ReactNode;
}) {
  const segment = useSelectedLayoutSegment();
  const router = useRouter();
  /* closes at once, without waiting for the list's address to load */
  const [closing, setClosing] = useState(false);
  const [seen, setSeen] = useState(segment);
  if (segment !== seen) {
    setSeen(segment);
    setClosing(false);
  }
  /* something was typed and not saved */
  const dirty = useRef(false);
  const last = useRef(segment);

  useEffect(() => {
    dirty.current = false;
    if (segment !== null) last.current = segment;
  }, [segment]);

  const onOpenChange = (open: boolean) => {
    if (open) return;
    if (dirty.current && !window.confirm("Discard your changes?")) return;
    setClosing(true);
    router.push(listHref, { scroll: false });
  };

  const touch = () => {
    dirty.current = true;
  };

  return (
    <>
      {segment === null && children}
      <Sheet open={segment !== null && !closing} onOpenChange={onOpenChange}>
        <SheetContent
          className={`gap-0 data-[side=right]:w-full ${wide ? "data-[side=right]:sm:max-w-[min(72rem,94vw)]" : "data-[side=right]:sm:max-w-xl"}`}
          /* there is no trigger to go back to, so find the row's link */
          onCloseAutoFocus={(event) => {
            const link = document.querySelector<HTMLElement>(
              `main a[href="${listHref}/${last.current}"]`,
            );
            if (!link) return;
            event.preventDefault();
            link.focus({ preventScroll: true });
          }}
        >
          <div
            className="flex min-h-0 flex-1 flex-col"
            onInput={touch}
            onClick={(event) => {
              if ((event.target as Element).closest('[role="checkbox"]'))
                touch();
            }}
          >
            {segment !== null && children}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
