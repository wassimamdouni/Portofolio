import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ThemeToggle, THEME_SCRIPT } from "@/components/ThemeToggle";
import { Tracker } from "@/components/Tracker";
import { getProfile, siteUrl } from "@/lib/profile";
import { LOCALE_PATHS, LOCALES, OG_LOCALES, type Locale } from "@/lib/types";
import "@/app/globals.css";

// Each language has its own root layout (app/(en)/layout.tsx and
// app/(fr)/layout.tsx) so <html lang> is right in the prerendered HTML.
// Both render this shell.

const display = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const sans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function rootMetadata(locale: Locale): Promise<Metadata> {
  const [{ site, person }, base] = await Promise.all([getProfile(locale), siteUrl()]);
  const path = LOCALE_PATHS[locale];

  return {
    metadataBase: new URL(base),
    title: site.title,
    description: site.description,
    authors: [{ name: person.name, url: person.linkedin }],
    alternates: {
      canonical: path,
      languages: { ...LOCALE_PATHS, "x-default": LOCALE_PATHS.en },
    },
    openGraph: {
      type: "profile",
      url: path,
      siteName: person.name,
      title: site.title,
      description: site.description,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
    },
  };
}

// Browser UI color, matched to the page background in each theme.
export const rootViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f1e6" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1524" },
  ],
};

export async function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { ui } = await getProfile(locale);

  return (
    // suppressHydrationWarning: THEME_SCRIPT may set data-theme before React loads.
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      {/* Root layout shell, not a page: a plain <head> is right here. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip bg-bg font-sans text-ink">
        <header id="top" className="mx-auto flex w-full max-w-6xl items-center justify-end gap-3 px-6 pt-6">
          <LanguageSwitch locale={locale} label={ui.language_switch} names={ui.language_names} />
          <ThemeToggle label={ui.theme_toggle} />
        </header>
        {children}
        <Footer locale={locale} />
        <Tracker />
      </body>
    </html>
  );
}
