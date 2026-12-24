import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";
import { projectVideo } from "@/lib/videos";
import { LensProjectList } from "./LensProjectList";

/** "Selected work": every project, re-sorted around the active lens. */
export async function Work({ locale }: { locale: Locale }) {
  const { work, cards, projects } = await getProfile(locale);
  const listProps = { work, cards, projects: projects.map(({ videos, ...p }) => ({ ...p, video: projectVideo(videos, locale) })) };

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-10 md:py-14"
    >
      <div className="eyebrow">
        <h2 id="work-title" className="eyebrow-pill">
          {work.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-muted md:text-lg">
        {work.intro}
      </p>

      <LensProjectList {...listProps} />
    </section>
  );
}
