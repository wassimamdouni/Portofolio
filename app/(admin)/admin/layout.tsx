import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "@/components/admin/Toaster";
import { THEME_SCRIPT } from "@/components/ThemeToggle";
import { fontVariables } from "@/lib/fonts";
import "@/app/globals.css";
import "./admin.css";

// Root layout of the private admin (/admin). Its own <html>, like each
// language of the site. Never indexed; the proxy adds no-store and noindex.

export const metadata: Metadata = {
  title: { template: "%s · Admin", default: "Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f1e6" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1524" },
  ],
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fontVariables} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="admin-body bg-bg font-sans text-ink">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
