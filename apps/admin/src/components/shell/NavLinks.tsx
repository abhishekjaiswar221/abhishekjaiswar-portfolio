"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavSection = {
  title?: string;
  links: { href: string; label: string }[];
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
                  className="hover:bg-muted aria-[current=page]:bg-muted flex h-11 items-center rounded-md px-2 text-sm aria-[current=page]:font-semibold md:h-8"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
