import { SuitIcon } from "@/components/hero/CardIcon";
import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";

/** "How I work": three short sentences, each marked with a card suit. Same for every lens. */
export async function HowIWork({ locale }: { locale: Locale }) {
  const { how_i_work: copy } = await getProfile(locale);

  return (
    <section
      id="how-i-work"
      aria-labelledby="how-i-work-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="how-i-work-title" className="eyebrow-pill">
          {copy.title}
        </h2>
      </div>

      <ol role="list" className="mt-10 grid gap-5 md:mt-12 md:grid-cols-3">
        {copy.points.map((point, i) => (
          <li key={point} className="info-panel">
            <SuitIcon index={i} className="how-suit" />
            <p className="mt-4 max-w-[68ch] text-base md:text-lg">{point}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
