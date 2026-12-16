import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_CARD } from "@/lib/types";
import { LensTimeline } from "./LensTimeline";
import { Timeline } from "./Timeline";

/** "Experience": every job as a timeline, re-sorted around the active lens. */
export function Experience() {
  const { experience_section, cards, experience } = getProfile();
  const timelineProps = { copy: experience_section, cards, experience };

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="experience-title" className="eyebrow-pill">
          {experience_section.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-muted md:text-lg">
        {experience_section.intro}
      </p>

      {/* useSearchParams needs a Suspense boundary. The fallback is the same
          timeline on the default lens, so the static HTML already shows every job. */}
      <Suspense fallback={<Timeline {...timelineProps} lens={DEFAULT_CARD} />}>
        <LensTimeline {...timelineProps} />
      </Suspense>
    </section>
  );
}
