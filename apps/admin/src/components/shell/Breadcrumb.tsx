"use client";

/* Where this screen sits: its section, then its name */
import { usePathname } from "next/navigation";
import { isCurrent, type NavSection } from "./navigation";

export function Breadcrumb({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  const section = sections.find((s) =>
    s.links.some((link) => isCurrent(link.href, pathname)),
  );
  const link = section?.links.find((l) => isCurrent(l.href, pathname));

  return (
    <p className="flex min-w-0 items-center gap-2 text-sm">
      {section?.title && (
        <span className="text-muted-foreground hidden sm:inline">
          {section.title} <span aria-hidden="true">/</span>
        </span>
      )}
      <span className="truncate font-medium">{link?.label}</span>
    </p>
  );
}
