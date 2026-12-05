"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { CMDK_OPEN_EVENT } from "@/components/nav/Nav";
import { copyText } from "@/lib/clipboard";
import { buildCommands, filterCommands, type Command } from "@/lib/commands";
import type { Social } from "@/lib/data/types";
import { prefersReducedMotion } from "@/lib/reveal";
import { toggleTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

/* ⌘K / Ctrl+K anywhere, or the nav button. A modal combobox: typing filters,
   arrows move, Enter runs, Escape or the backdrop closes and focus goes back
   to whatever opened it. */
export function CommandMenu({
  socials,
  contactEmail,
}: {
  socials: Social[];
  contactEmail: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);

  const commands = useMemo(
    () => buildCommands(socials, contactEmail),
    [socials, contactEmail],
  );
  /* an empty section is left off the home page, so don't offer to go there */
  const results = filterCommands(query, commands).filter(
    ({ action }) =>
      !open ||
      pathname !== "/" ||
      action.kind !== "section" ||
      document.getElementById(action.id) !== null,
  );
  const active = Math.min(sel, Math.max(0, results.length - 1));
  const activeId = results[active]
    ? `cmdk-opt-${results[active].id}`
    : undefined;

  const show = useCallback(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setSel(0);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setShown(false);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && document.contains(opener)) opener.focus();
  }, []);

  /* opening: lock the page, focus the input, then fade the panel in */
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("cmdk-open");
    inputRef.current?.focus();
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("cmdk-open");
    };
  }, [open]);

  /* keep the selected option in view */
  useEffect(() => {
    if (!open || !activeId) return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [open, activeId]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        (e.key?.toLowerCase() === "k" || e.code === "KeyK")
      ) {
        e.preventDefault();
        if (open) close();
        else show();
      }
    };
    const onOpen = () => {
      if (!open) show();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener(CMDK_OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener(CMDK_OPEN_EVENT, onOpen);
    };
  }, [open, show, close]);

  const goToSection = (id: string) => {
    const el = document.getElementById(id);
    if (pathname !== "/" || !el) {
      router.push(`/#${id}`);
      return;
    }
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const run = (c: Command | undefined) => {
    if (!c) return;
    close();
    const a = c.action;
    switch (a.kind) {
      case "section":
        goToSection(a.id);
        break;
      case "page":
        router.push(a.href);
        break;
      case "external":
        window.open(a.href, "_blank", "noopener");
        break;
      case "copy-email":
        void copyText(contactEmail).then((ok) =>
          toast(
            ok
              ? `Email copied: ${contactEmail}`
              : `Couldn’t copy. It’s ${contactEmail}`,
          ),
        );
        break;
      case "theme":
        toggleTheme();
        break;
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = results.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (n) setSel((active + 1) % n);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (n) setSel((active - 1 + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
    }
  };

  /* group headings only for the full list; a filtered list is one ranking */
  const grouped = !query.trim();

  return (
    <div
      className={shown ? "cmdk is-open" : "cmdk"}
      hidden={!open}
      onKeyDown={onKeyDown}
    >
      <div className="cmdk-backdrop" onClick={close} />
      <div
        className="cmdk-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
      >
        <div className="cmdk-search">
          <span className="mono" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            aria-label="Search commands"
            placeholder="Jump to a section, page or action"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSel(0);
            }}
          />
          <kbd className="mono">esc</kbd>
        </div>
        <ul
          className="cmdk-list"
          id="cmdk-list"
          role="listbox"
          aria-label="Commands"
        >
          {results.map((c, i) => (
            <CommandRow
              key={c.id}
              command={c}
              heading={
                grouped && c.group !== results[i - 1]?.group
                  ? c.group
                  : undefined
              }
              selected={i === active}
              onHover={() => setSel(i)}
              onRun={() => run(c)}
            />
          ))}
        </ul>
        <p className="cmdk-empty" hidden={results.length > 0}>
          No matches. Try “lab” or “email”.
        </p>
        <p className="cmdk-foot mono">
          <span>↑↓ move</span>
          <span>↵ run</span>
          <span>esc close</span>
        </p>
      </div>
    </div>
  );
}

function CommandRow({
  command,
  heading,
  selected,
  onHover,
  onRun,
}: {
  command: Command;
  heading?: string;
  selected: boolean;
  onHover: () => void;
  onRun: () => void;
}) {
  return (
    <>
      {heading && (
        <li className="cmdk-group mono" role="presentation">
          {heading}
        </li>
      )}
      <li
        id={`cmdk-opt-${command.id}`}
        className="cmdk-item"
        role="option"
        aria-selected={selected}
        onMouseMove={selected ? undefined : onHover}
        onClick={onRun}
      >
        <span>{command.label}</span>
        <span className="mono cmdk-hint">{command.group}</span>
      </li>
    </>
  );
}
