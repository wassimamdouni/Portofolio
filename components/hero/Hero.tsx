import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_CARD } from "@/lib/types";
import { CardHand } from "./CardHand";
import { LensCardHand } from "./LensCardHand";

const buttonBase =
  "inline-flex h-12 items-center justify-center rounded-full px-6 font-medium transition-colors motion-reduce:transition-none";

export function Hero() {
  const { person, hero, cards } = getProfile();
  const handProps = { cards, labelledBy: "card-hand-label", activeLabel: hero.active_label };

  return (
    <section aria-labelledby="hero-title" className="mx-auto w-full max-w-6xl px-6 pt-10 pb-20 md:pt-16">
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">{person.location}</p>
        <h1
          id="hero-title"
          className="mt-3 font-display text-5xl font-bold tracking-tight text-balance md:text-7xl"
        >
          {person.name}
        </h1>
        <p className="mt-5 text-lg text-muted md:text-xl">{hero.intro}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={`mailto:${person.email}`}
            className={`${buttonBase} bg-accent text-on-accent hover:bg-ink hover:text-bg`}
          >
            {hero.cta_contact}
          </a>
          <a
            href="#work"
            className={`${buttonBase} border-2 border-ink text-ink hover:bg-ink hover:text-bg`}
          >
            {hero.cta_work}
          </a>
        </div>
      </div>

      <div className="mt-14 md:mt-20">
        <div className="eyebrow">
          <h2 id="card-hand-label" className="eyebrow-pill">
            {hero.cards_label}
          </h2>
        </div>
        <p className="mt-3 text-center text-base text-muted md:text-lg">{hero.cards_hint}</p>

        {/* useSearchParams needs a Suspense boundary. The fallback is the same
            hand on the default lens, so the static HTML already shows the cards. */}
        <Suspense fallback={<CardHand {...handProps} active={DEFAULT_CARD} />}>
          <LensCardHand {...handProps} />
        </Suspense>
      </div>
    </section>
  );
}
