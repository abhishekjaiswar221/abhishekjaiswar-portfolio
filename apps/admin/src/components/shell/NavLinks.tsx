"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavSection = {
  title?: string;
  links: {
    href: string;
    label: string;
    /* a number waiting for attention */
    mark?: { count: number; meaning: string };
  }[];
};

export function NavLinks({
  sections,
  onNavigate,
}: {
  sections: NavSection[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <div key={section.title ?? "top"}>
          {section.title && (
            <p className="text-muted-foreground px-2 pb-1 text-xs font-medium">
              {section.title}
            </p>
          )}
          <ul>
            {section.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onNavigate}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  className="hover:bg-muted aria-[current=page]:bg-muted flex h-11 items-center justify-between gap-2 rounded-md px-2 text-sm aria-[current=page]:font-semibold md:h-8"
                >
                  {link.label}
                  {link.mark && (
                    <span className="bg-primary text-primary-foreground min-w-5 rounded-full px-1.5 text-center text-xs font-medium tabular-nums leading-5">
                      {link.mark.count}
                      <span className="sr-only"> {link.mark.meaning}</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
