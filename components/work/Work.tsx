import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_CARD } from "@/lib/types";
import { LensProjectList } from "./LensProjectList";
import { ProjectList } from "./ProjectList";

/** "Selected work": every project, re-sorted around the active lens. */
export function Work() {
  const { work, cards, projects } = getProfile();
  const listProps = { work, cards, projects };

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="work-title" className="eyebrow-pill">
          {work.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-muted md:text-lg">
        {work.intro}
      </p>

      {/* useSearchParams needs a Suspense boundary. The fallback is the same
          list on the default lens, so the static HTML already shows every project. */}
      <Suspense fallback={<ProjectList {...listProps} lens={DEFAULT_CARD} />}>
        <LensProjectList {...listProps} />
      </Suspense>
    </section>
  );
}
