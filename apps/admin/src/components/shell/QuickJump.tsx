"use client";

/* Ctrl+K or ⌘K: type part of a name to go to any screen, or to add an entry */
import { PlusIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { matches } from "@/lib/content/filter";
import { NavIcon } from "./NavIcon";
import type { NavSection } from "./navigation";

type Place = { href: string; label: string; group: string; add?: boolean };

function places(sections: NavSection[]): Place[] {
  const screens = sections.flatMap((section) =>
    section.links.map((link) => ({
      href: link.href,
      label: link.label,
      group: section.title ?? "",
    })),
  );
  const additions = sections.flatMap((section) =>
    section.links.flatMap((link) =>
      link.noun
        ? [
            {
              href: `${link.href}/new`,
              label: `New ${link.noun}`,
              group: link.label,
              add: true,
            },
          ]
        : [],
    ),
  );
  return [...screens, ...additions];
}

export function QuickJump({ sections }: { sections: NavSection[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const id = useId();

  const found = places(sections).filter((place) =>
    matches(`${place.label} ${place.group}`, query),
  );
  const active = Math.min(at, Math.max(found.length - 1, 0));

  const change = (next: boolean) => {
    setOpen(next);
    setQuery("");
    setAt(0);
  };

  const go = (place: Place | undefined) => {
    if (!place) return;
    change(false);
    router.push(place.href);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      /* not over an open entry, which could lose what was typed in it */
      if (document.querySelector('[role="dialog"], [role="alertdialog"]'))
        return;
      setQuery("");
      setAt(0);
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document
      .getElementById(`${id}-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, id]);

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger asChild>
        <Button
          variant="outline"
          aria-label="Jump to a screen"
          aria-keyshortcuts="Control+K Meta+K"
          className="text-muted-foreground size-11 gap-2 font-normal md:size-9 lg:w-64 lg:justify-start lg:px-2.5"
        >
          <SearchIcon />
          <span className="hidden lg:inline">Jump to…</span>
          <kbd className="bg-muted ml-auto hidden rounded border px-1.5 font-sans text-xs lg:inline">
            Ctrl K
          </kbd>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="data-open:animate-in data-open:fade-in-0 fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content className="bg-popover text-popover-foreground data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 fixed left-1/2 top-[12vh] z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border shadow-2xl">
          <Dialog.Title className="sr-only">Jump to a screen</Dialog.Title>
          <Dialog.Description className="sr-only">
            Type to narrow the list, move with the arrow keys and press Enter.
          </Dialog.Description>
          <div className="flex items-center gap-2 border-b px-3">
            <SearchIcon
              aria-hidden="true"
              className="text-muted-foreground size-4"
            />
            <input
              role="combobox"
              aria-label="Screen or action"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={
                found.length > 0 ? `${id}-${active}` : undefined
              }
              placeholder="Where to?"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setAt(0);
              }}
              onKeyDown={(event) => {
                const step =
                  event.key === "ArrowDown"
                    ? 1
                    : event.key === "ArrowUp"
                      ? -1
                      : 0;
                if (step && found.length > 0) {
                  event.preventDefault();
                  setAt((active + step + found.length) % found.length);
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  go(found[active]);
                }
              }}
              className="placeholder:text-muted-foreground h-12 w-full bg-transparent text-base outline-none md:text-sm"
            />
          </div>
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-label="Screens"
            className="max-h-[min(24rem,50vh)] overflow-y-auto p-1"
          >
            {found.map((place, i) => (
              <li
                key={place.href}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setAt(i)}
                onClick={() => go(place)}
                className="aria-selected:bg-muted flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm md:min-h-9"
              >
                {place.add ? (
                  <PlusIcon
                    aria-hidden="true"
                    className="text-muted-foreground size-4"
                  />
                ) : (
                  <NavIcon
                    href={place.href}
                    className="text-muted-foreground size-4"
                  />
                )}
                <span className="min-w-0 flex-1 truncate">{place.label}</span>
                <span className="text-muted-foreground text-xs">
                  {place.group}
                </span>
              </li>
            ))}
          </ul>
          {found.length === 0 && (
            <p
              role="status"
              className="text-muted-foreground px-4 pb-4 text-sm"
            >
              Nothing by that name.
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
