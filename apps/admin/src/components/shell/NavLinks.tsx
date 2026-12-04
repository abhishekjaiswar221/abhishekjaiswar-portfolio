"use client";

import { Loader2Icon } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "./NavIcon";
import { isCurrent, type NavSection } from "./navigation";

/* the link's icon turns while its screen is on the way */
function LinkIcon({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <Loader2Icon aria-hidden="true" className="size-4 shrink-0 animate-spin" />
  ) : (
    <NavIcon href={href} className="size-4 shrink-0" />
  );
}

export function NavLinks({
  sections,
  onNavigate,
}: {
  sections: NavSection[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <div key={section.title ?? "top"}>
          {section.title && (
            <p className="text-muted-foreground px-2 pb-1 text-xs font-medium">
              {section.title}
            </p>
          )}
          <ul className="space-y-0.5">
            {section.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onNavigate}
                  aria-current={
                    isCurrent(link.href, pathname) ? "page" : undefined
                  }
                  className="text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground flex h-11 items-center gap-2.5 rounded-md px-2 text-sm aria-[current=page]:font-semibold md:h-8"
                >
                  <LinkIcon href={link.href} />
                  <span className="min-w-0 flex-1 truncate">{link.label}</span>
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
