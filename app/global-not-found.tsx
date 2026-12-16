import type { Metadata } from "next";
import { RootShell, rootViewport } from "@/components/RootShell";
import { getProfile } from "@/lib/profile";
import { LOCALE_PATHS, LOCALES } from "@/lib/types";

// 404 for any unknown URL. Each language has its own root layout, so there is
// no shared layout to show a 404 in: this page brings its own (the English
// shell) and says it in every language, since the URL does not tell which.

export async function generateMetadata(): Promise<Metadata> {
  const copies = await Promise.all(LOCALES.map((l) => getProfile(l)));
  return { title: copies.map((p) => p.not_found.title).join(" · ") };
}
export const viewport = rootViewport;

export default async function GlobalNotFound() {
  const copies = await Promise.all(LOCALES.map((l) => getProfile(l)));
  return (
    <RootShell locale="en">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-12 px-6 py-24 text-center">
        <h1 className="font-display text-7xl font-bold tracking-tight md:text-8xl">404</h1>
        {LOCALES.map((l, i) => {
          const copy = copies[i].not_found;
          return (
            <section key={l} lang={l} className="max-w-[68ch]">
              <h2 className="font-display text-2xl font-bold md:text-3xl">{copy.title}</h2>
              <p className="mt-2 text-muted">{copy.text}</p>
              <a href={LOCALE_PATHS[l]} className="footer-link mt-4 inline-block">
                {copy.home_link}
              </a>
            </section>
          );
        })}
      </main>
    </RootShell>
  );
}
