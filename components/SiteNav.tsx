"use client";

import { Download, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface SiteNavProps {
  links: { href: string; label: string }[];
  label: string;
  menuLabel: string;
  /** Missing while there is no CV file. `lang`: the language of the file. */
  cv: { href: string; lang: string; label: string } | null;
  /** The language switch, shown in the panel only on narrow phones (no room in the bar). */
  languages?: ReactNode;
}

/**
 * Section links and the CV button. One list: a row on large screens, a panel
 * under the bar on small ones, opened by the menu button. Picking a link,
 * Escape, a click outside or tabbing out closes the panel.
 */
export function SiteNav({ links, label, menuLabel, cv, languages }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const Icon = open ? X : Menu;
  return (
    <nav
      ref={nav}
      aria-label={label}
      className="site-nav"
      data-open={open || undefined}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
      >
        <Icon size={20} aria-hidden="true" />
        {menuLabel}
      </button>
      <ul id="site-menu" role="list" className="site-menu">
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} className="site-link" onClick={() => setOpen(false)}>
              {link.label}
            </a>
          </li>
        ))}
        {cv && (
          <li>
            <a href={cv.href} hrefLang={cv.lang} download className="cv-button" onClick={() => setOpen(false)}>
              <Download size={18} aria-hidden="true" />
              {cv.label}
            </a>
          </li>
        )}
        {languages && <li className="site-menu-lang">{languages}</li>}
      </ul>
    </nav>
  );
}
