import { getProfile } from "@/lib/profile";
import type { CardBack, CardId, Locale, Profile } from "@/lib/types";
import { LensCardHand } from "./LensCardHand";

const buttonBase =
  "inline-flex h-12 items-center justify-center rounded-full px-6 font-medium transition-colors motion-reduce:transition-none";

/**
 * Facts for the back of each card, all counted from the JSON. Same rule as
 * the sections below: the Joker lens holds everything. Skills of a group the
 * card owns come first, then single skills tagged with the card.
 */
function cardBacks({ cards, projects, experience, skills, skill_lenses }: Profile) {
  const groups = Object.entries(skills);
  // Same as splitByLens in lib/lens.ts (a client module, so not imported here).
  const count = (items: { cards: CardId[] }[], id: CardId) =>
    id === "joker" ? items.length : items.filter((item) => item.cards.includes(id)).length;
  return Object.fromEntries(
    cards.map(({ id }) => {
      const owned = groups.filter(([g]) => skill_lenses.groups[g]?.includes(id)).flatMap(([, list]) => list);
      const tagged = groups
        .filter(([g]) => !skill_lenses.groups[g]?.includes(id))
        .flatMap(([, list]) => list.filter((s) => skill_lenses.skills[s]?.includes(id)));
      const back: CardBack = {
        projects: count(projects, id),
        jobs: count(experience, id),
        skills: id === "joker" ? groups.flatMap(([, list]) => list) : [...owned, ...tagged],
      };
      return [id, back];
    }),
  ) as Record<CardId, CardBack>;
}

export async function Hero({ locale }: { locale: Locale }) {
  const profile = await getProfile(locale);
  const { person, hero, cards, visibility: show } = profile;
  const handProps = {
    cards,
    backs: cardBacks(profile),
    copy: hero,
    labelledBy: "card-hand-label",
  };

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
          {/* A hidden section (admin Settings) takes its button with it. */}
          {show.contact && (
            <a
              href="#contact"
              className={`${buttonBase} bg-accent text-on-accent hover:bg-ink hover:text-bg`}
            >
              {hero.cta_contact}
            </a>
          )}
          {show.work && (
            <a
              href="#work"
              className={`${buttonBase} border-2 border-ink text-ink hover:bg-ink hover:text-bg`}
            >
              {hero.cta_work}
            </a>
          )}
        </div>
      </div>

      <div className="mt-14 md:mt-20">
        <div className="eyebrow">
          <h2 id="card-hand-label" className="eyebrow-pill">
            {hero.cards_label}
          </h2>
        </div>
        <p className="mt-3 text-center text-base text-muted md:text-lg">{hero.cards_hint}</p>

        <LensCardHand {...handProps} />
      </div>
    </section>
  );
}
