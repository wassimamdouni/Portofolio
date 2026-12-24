// Project videos shown in the project scroll, one file per language. They are
// files of the site (public/projects/<id>), not of the admin's media library.
// Standard MP4 (H.264), index first, so that phones can seek in them.
// The page loads only the poster: the video loads when someone presses play.

import type { Locale, ProjectVideo } from "./types";

const VIDEOS: Record<string, Record<Locale, ProjectVideo>> = {
  tamrino: {
    en: { src: "/projects/tamrino/video-en.mp4", poster: "/projects/tamrino/video-en.webp" },
    fr: { src: "/projects/tamrino/video-fr.mp4", poster: "/projects/tamrino/video-fr.webp" },
  },
};

export const projectVideo = (id: string, locale: Locale): ProjectVideo | undefined => VIDEOS[id]?.[locale];
