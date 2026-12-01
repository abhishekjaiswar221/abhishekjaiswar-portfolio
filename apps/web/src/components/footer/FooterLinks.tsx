"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Social } from "@/lib/data/types";

/* Socials only on the home page; every other page points to /links. */
export function FooterLinks({ socials }: { socials: Social[] }) {
  const onHome = usePathname() === "/";
  return (
    <ul className="footer-links">
      {onHome &&
        socials.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
      <li>
        <Link href="/links">all links</Link>
      </li>
    </ul>
  );
}
