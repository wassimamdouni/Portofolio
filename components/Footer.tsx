import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";

/** Site footer: name and city, a short credit, and a link back to the top. */
export async function Footer({ locale }: { locale: Locale }) {
  const { person, footer } = await getProfile(locale);

  return (
    <footer className="site-footer">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-8 text-base text-muted">
        <p>
          © {person.name} · {person.location}
        </p>
        <p>{footer.built_with}</p>
        <a href="#top" className="footer-link">
          {footer.back_to_top}
          <span aria-hidden="true"> ↑</span>
        </a>
      </div>
    </footer>
  );
}
