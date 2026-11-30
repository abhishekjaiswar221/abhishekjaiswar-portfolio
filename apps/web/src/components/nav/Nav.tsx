"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/projects", label: "projects" },
  { href: "/notes", label: "notes" },
  { href: "/links", label: "links" },
] as const;

/* Fired for the command menu, which listens for it once it is mounted. */
export const CMDK_OPEN_EVENT = "fn:cmdk-open";

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [openFor, setOpenFor] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const openRef = useRef(open);

  /* the phone menu closes whenever the route changes */
  if (openFor !== pathname) {
    setOpenFor(pathname);
    setOpen(false);
  }

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  /* Hidden while scrolling down, back as soon as the reader scrolls up. It never
     hides near the top, with the phone menu or command menu open, or around
     keyboard focus. */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const root = document.documentElement;
    let lastY = window.scrollY;

    const keyboardInside = () => {
      const el = document.activeElement;
      return !!el && nav.contains(el) && el.matches(":focus-visible");
    };
    const pinned = () =>
      openRef.current ||
      root.classList.contains("cmdk-open") ||
      keyboardInside();

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      setScrolled(y > 24);
      if (y <= nav.offsetHeight) setHidden(false);
      else if (Math.abs(y - lastY) < 6)
        return; // jitter: keep lastY so slow scrolling still adds up
      else setHidden(y > lastY && !pinned());
      lastY = y;
    };
    const onFocusIn = () => {
      if (keyboardInside()) setHidden(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    nav.addEventListener("focusin", onFocusIn);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      nav.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  /* phone menu: Escape and clicks outside close it */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !root.classList.contains("cmdk-open")) {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  const className = [
    "nav",
    scrolled && "is-scrolled",
    hidden && "is-hidden",
    open && "is-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={className} ref={navRef}>
      <div className="nav-inner wrap">
        <Link className="wordmark" href="/" aria-label="abhishek jaiswar, home">
          abhishek jaiswar<span aria-hidden="true">✦</span>
        </Link>
        <nav className="nav-links" id="nav-links" aria-label="Primary">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-tools">
          <span className="nav-sep" aria-hidden="true" />
          <button
            className="icon-btn nav-cmdk"
            type="button"
            onClick={() => document.dispatchEvent(new Event(CMDK_OPEN_EVENT))}
          >
            ⌘K<span className="visually-hidden"> open command menu</span>
          </button>
          <ThemeToggle />
          <Link className="btn btn--primary nav-cta" href="/#contact">
            Let&apos;s build yours
          </Link>
          <button
            ref={menuBtnRef}
            className="icon-btn menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 8h16M4 16h16"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
