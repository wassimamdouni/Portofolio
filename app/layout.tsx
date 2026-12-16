import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/Footer";
import { THEME_SCRIPT, ThemeToggle } from "@/components/ThemeToggle";
import { getProfile } from "@/lib/profile";
import "./globals.css";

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

export const metadata: Metadata = {
  title: getProfile().person.name,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { ui } = getProfile();

  return (
    // suppressHydrationWarning: THEME_SCRIPT may set data-theme before React loads.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip bg-bg font-sans text-ink">
        <header id="top" className="mx-auto flex w-full max-w-6xl justify-end px-6 pt-6">
          <ThemeToggle label={ui.theme_toggle} />
        </header>
        {children}
        <Footer />
      </body>
    </html>
  );
}
