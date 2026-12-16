"use client";

import type { MouseEvent } from "react";
import { LOCALE_PATHS, LOCALES, type Locale } from "@/lib/types";

interface LanguageSwitchProps {
  locale: Locale;
  /** Accessible name of the group, e.g. "Language". */
  label: string;
  /** Each language's name in that language, read after "EN" / "FR". */
  names: Record<Locale, string>;
}

/**
 * EN / FR links in the header. Each language is its own page (/ and /fr).
 * The picked lens (?lens=) comes along; the new page opens at the top.
 */
export function LanguageSwitch({ locale, label, names }: LanguageSwitchProps) {
  // Plain links work without JavaScript; just before the visit, add the
  // current ?lens= so the same card stays picked. Not the #hash: it is the
  // last anchor clicked (e.g. #work from "View work"), not where the visitor
  // is now, so keeping it made the new page jump to that section.
  function keepState(event: MouseEvent<HTMLAnchorElement>, target: Locale) {
    event.currentTarget.href = LOCALE_PATHS[target] + window.location.search;
  }

  return (
    <nav aria-label={label} className="lang-switch">
      {LOCALES.map((l) => (
        <a
          key={l}
          href={LOCALE_PATHS[l]}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "page" : undefined}
          onClick={(e) => keepState(e, l)}
          onAuxClick={(e) => keepState(e, l)}
          onContextMenu={(e) => keepState(e, l)}
        >
          {/* Name read: "FR, Français". It starts with the visible text (WCAG 2.5.3). */}
          {l.toUpperCase()}
          <span className="sr-only">, {names[l]}</span>
        </a>
      ))}
    </nav>
  );
}
