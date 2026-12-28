# Wassim Amdouni - Portfolio

Personal portfolio for Wassim Amdouni (Tunis). Replaces https://wassim-amdouni-portofolio.vercel.app/.

## Concept: "The Joker"
Wassim moves between careers (data/AI, mobile, IoT, web, plus hands-on jobs outside tech). The site turns that into its strength:
- The hero shows a hand of **cards**: Data & AI, Mobile, **The Joker**, IoT, Web. The Joker (the wild card: adaptable, hands-on) is always the **center** card; the loader fails the build otherwise. The `joker` tag also marks the hands-on jobs outside tech.
- Light/dark switch in the header; follows the system until the visitor picks one.
- Clicking a card re-sorts the whole page (projects, experience, skills) around that lens. Default lens: **the Joker** (asked by Wassim 2026-12-22; Data & AI from 2026-12-20 to 2026-12-22).
- **Joker lens = show everything:** all projects and all jobs (the hands-on jobs tagged `joker` included). Other lenses filter by their tag.
- Tone: confident, warm, a little playful. Never gimmicky enough to hide the work.

## Layout redesign (branch `new-designe`, asked by Wassim 2026-12-20)
Where this section and an older note below disagree, this section wins. Colors, fonts and the cards idea did not change.
- **Header** (`components/SiteHeader.tsx`, `SiteNav.tsx`): stays at the top; Projects, Experience, Skills, Contact, Download CV, EN/FR, theme. Under 64rem a menu button opens the links. Under 30rem the bar shows "W. Amdouni" (made from `person.name`; screen readers get the full name) and EN/FR moves into the menu panel, so everything fits a 320px phone (asked by Wassim 2026-12-22). No element has the id `top` (a sticky one would stop "Back to top").
- **CV:** one PDF per language, uploaded in the admin (Settings, CV panel; `CvManager.tsx`, `saveCv`), no deploy needed. Stored as the `cv` row of `sections` (`{ en, fr }`, made by the first save; `db.mjs seed --force` drops it) and in the media bucket, `documents/cv-<lang>-<id>.pdf`. Replacing or removing a CV deletes its old file (it holds personal details). A page without its own CV offers the other language; with none, the header button hides (`cvLink` in `lib/cv.ts`). The hero has no CV button: its second button is always "View projects" (`hero.cta_work`, asked by Wassim 2026-12-22). The temporary `public/wassim-amdouni-cv.pdf` was deleted on 2026-12-22 (Wassim had uploaded his CVs); `next.config.ts` still uses a file of that name, if one is added, until the first save.
- **Hero:** two columns from 64rem: name, `hero.headline`, intro, buttons / a smaller hand. The intro changes with the picked card: card `intro` (`HeroIntro`), else `hero.intro`; the five texts were approved by Wassim (2026-12-22, migration 0011). The Joker's second sentence repeated its story; Wassim picked a new one (migration 0012, applied to production 2026-12-22). Wassim kept the headline (2026-12-22). The card backs no longer list skills (the cards are too small).
- **Projects:** the featured cards change with the lens (asked by Wassim 2026-12-22): three per card, set in code in `FEATURED_BY_LENS` (`lib/featured.ts`, not the admin; the old `featured` column is no longer read). The first is the large card, the other two share a row; marked "In your hand" when they match the lens. An unpublished project is skipped. A featured card can print one result, project `card_result` (taken from its results), always with `metrics_caveat` under it (the build fails without them); only the chest X-ray has one (asked by Wassim 2026-12-22; since 2026-12-28 it gives both 92.98% on its own dataset and 53.8% at another hospital). Then the other matching projects as short rows (`ProjectRow`), the rest under "More projects"; each project shows once, so `#project-<id>` anchors always work (`ProjectList` scrolls to the anchor again once a `?lens=` from the URL is applied).
- **Experience:** one column of short entries (summary cut to 2 lines, "Show more"). No alternating timeline, year pills or initials tiles; a logo shows once it is set.
- **Skills:** up to 12 main skills per card, the ones used in the most projects of that card first (`mainSkills` in `Skills.tsx`); Wassim picked the 12 of Data & AI himself (`LEAD_SKILLS`, 2026-12-20: Machine Learning, Deep Learning and NLP first; SQL and Power BI instead of Matplotlib and OpenCV); "Show all skills" opens the old groups.
- **Small text:** 14px or more, except the words printed on the hero cards and the diploma seal.
- **Polish (asked by Wassim 2026-12-20):** the results footnote is short ("Results as reported in the thesis."); the old draft notes are TODOs in `supabase/seed/profile.json` (`_metrics_todo`) and migration 0006, never on the site. Project scroll: thin handles under 64rem (1.25rem; Wassim asked to show them on phones 2026-12-22, with the same 1 s opening), slim ones above (2.5rem, 3.5rem from 96rem); darker blurred backdrop; Close sits in a bar at the top of the page that does not scroll (`.holo-bar`; only `.holo-body` scrolls), so it never covers text, and gets the focus; Results come full width above "What I did" (asked by Wassim 2026-12-22); GitHub / live demo buttons under the title; no screenshots = one slim line, the gallery appears once they are set. Side-by-side featured cards share their rows (subgrid). The button reads "View details". The menu has Education (`ui.nav_education`). The hero intro leads with ML in mobile apps.
- **Improvements (branch `portfolio-improvements`, asked by Wassim 2026-12-20; where an older note disagrees, this wins):**
  - Projects outside the picked card are behind "More projects", hands-on jobs behind "Other experience" (name chosen by Wassim: the print job is the most recent one). Both use `components/MoreSection.tsx` (native `<details>`), closed by default; the Joker lens opens "Other experience". A job's project link opens "More projects".
  - New optional fields: project `disclaimer` (under the results) and `impact` (its own panel, hidden while empty), card `story` (instead of the tagline; the Joker's is by Claude, first sentence chosen by Wassim 2026-12-20, migration 0009). BODY GYM, Neapolis Car and Conference Management have an impact line approved by Wassim (migration 0010, 2026-12-20); he left the five other app projects empty. Never publish an `impact` without his OK: the questions are in `_impact_todo` in the seed.
  - **Migrations 0007 and 0008** (new text columns and labels; `card_pick` events) were applied to the production database on 2026-12-20.
  - Analytics: Vercel Web Analytics (turned on for the project 2026-12-20) on top of our own tracker, same rules (`lib/track.ts`). Vercel keeps custom events only on Pro, so card picks (`card_pick`) are also stored in `events` and shown in the admin ("Cards picked").
  - The contact form only stores messages for the admin inbox: no email is sent. Its spam trap (`extra_note`) has no label on purpose.
  - Link preview image: name + `hero.headline`.
  - No English CV: Wassim chose to skip it (2026-12-20), the English page offers the French file. Do not ask for it again; if he makes one, he uploads it in the admin.
- **Migration 0011** (card `intro`, project `card_result`, "View projects") was applied to the production database on 2026-12-22.
- **Tamrino (2026-12-24, migration 0013, applied to production):** replaces the BODY GYM BOUMHEL project card (hidden, not deleted), texts approved by Wassim. The gym stays in Experience, linked to Tamrino. First on the Mobile and Web cards. Its six pictures are files of the site (`public/projects/tamrino`), the same in both languages. Saving the project in the admin drops the French alt texts: the form has one language for them.
- **Project video (2026-12-24, migrations 0014 and 0015, applied to production):** one video per language, shown above the screenshots (`preload="none"`: only the poster loads). Uploaded in the admin at the bottom of each project's page (`VideoManager.tsx`, `saveProjectVideo`; saved at once, no deploy). Stored in `projects.videos` (`{ en, fr }`: src, poster, width, height) and the public bucket `videos` (MP4 up to 50 MB, JPEG previews; not listed in Media). The browser checks for H.264 and takes the preview from the video (`lib/admin/video-file.ts`). A page without its own video shows the other language (`projectVideo` in `lib/videos.ts`). Replacing or removing a video, or deleting its project, deletes its files. The Tamrino videos are still files of the site (`public/projects/tamrino`).
- **Kaggle link (2026-12-27, migration 0016, applied to production):** optional project `kaggle_url`, a third button (`work.kaggle_link`) beside GitHub and live demo in the scroll. Do not paste a full URL into a project text field: long addresses do not wrap and widen the scroll on phones.
- **ID Card Check with OCR (2026-12-28, migration 0017, applied to production):** texts and two pictures of the 2026 rebuild (`public/projects/ocr-identity`), wording approved by Wassim. The 2021 internship facts stay. No GitHub link while github.com/wassimamdouni/id-card-check-ocr is private. Two demo videos, English and French, as files of the site (migration 0018, applied to production 2026-12-28).
- **Neapolis Car (2026-12-28, migration 0019, applied to production):** texts and three pictures of the 2026 rebuild (`public/projects/neapolis-car`). The 2023 facts stay. The pictures carry the credits of the car photos (Wikimedia Commons): keep them. One silent demo video per language (migration 0020, applied to production; the French one shows the apps in French; the admin website is only in English).
- **Chest X-ray (2026-12-28, migration 0021, applied to production):** texts, results and two pictures of the 2026 update (`public/projects/chest-xray`), approved by Wassim. The thesis accuracy (92.57%) stays. Always show the 53.8% next to the 92.98%. The pictures carry the credit of the X-ray (Kermany et al., CC BY 4.0): keep it. Do not publish the COVID images: their dataset is for academic, non-commercial use. One silent demo video per language (migration 0022, applied to production; the app is only in English).
- **Screenshots open (2026-12-28, asked by Wassim):** a click on a project screenshot shows the whole picture in a second `<dialog>` above the scroll (`components/work/Screenshots.tsx`); a click anywhere, Close or Esc closes only the picture. React passes the picture's `close` event up to the scroll, so the scroll's `onClose` checks `event.target`. Label `work.screenshot_open`: migration 0023, applied to production 2026-12-28. Previous / next arrows (asked by Wassim 2026-12-28): beside the picture from 40rem, under it on phones; the left / right keys and a one-finger swipe work too (no swipe while zoomed in); they go round at the ends and hide when there is one picture. Labels: migration 0024, applied to production 2026-12-28.
- **Migration 0006** (the copy of that polish) was applied to the production database on 2026-12-20.
- **Migration 0005** (`featured` column and the new labels) was applied to the production database on 2026-12-20. `content-source.ts` still falls back to the seed file for a label the database does not have yet.

## Design direction: "The Joker's Table"
Reference image: `docs/design/joker-table-reference.png` (approved by Wassim 2026-12-15). Follow its **style**, not its content: its headline and subtitle are placeholder marketing copy and do not go on the site. Card order differs too: on the site the Joker is in the center.
Tokens live in `app/globals.css`; use them, do not add one-off colors.

**Mood:** printed playing cards on a card table. Warm, crafted, a bit playful; the work stays the focus.

**Palette** (theme colors switch with `light-dark()`):
- Light: background cream `#F7F1E6`, surface `#FFFDF8`, text ink navy `#1B2433`, muted `#545C6B`, accent card red `#B3261E`, gold `#C08A2A`.
- Dark: background deep navy `#0F1524`, surface `#182036`, text `#EDEEF3`, muted `#A3AABB`, accent `#E5675E`, gold `#D9A845`.
- Card faces stay cream (`#FBF7EE`, ink `#1B2433`) in **both** themes.
- Lens colors (decoration only: bands, icons, suits; never body text): Data & AI teal `#0E7C7B`, Mobile purple `#6B2FB3`, IoT orange `#C2410C`, Web blue `#1D5FC4`.
- Gold is for ornaments and the Joker card frame only (divider lines, stars), never text. Joker card gold `#B07A1E`.

**Fonts** (via `next/font`): Space Grotesk for headings and card names (bold, uppercase on cards); IBM Plex Sans for body; IBM Plex Mono for small labels, the eyebrow pill and card corner indices.

**Card hand:**
- A fan of cards on every screen size, phone included (smaller cards, never a vertical list or sideways scroll). Outer cards tilt and sit lower. Card width is computed from the card count so the whole hand fits a 320px phone.
- Card face: colored header band in the lens color, short name in bold uppercase, big bold icon in the lens color, corner index bottom-left (first letter + rank among lens cards: D1, M2, I3, W4), suit bottom-right (diamond, heart, club, spade). Thin inner border like a printed card.
- Joker card: gold frame and gold-tinted face, star above "JOKER", jester cap icon, a thin gold rule, the note "Wild card. Hands-on." (from the JSON), a small gold star bottom-right. No band, index or suit.
- Active card: straight, raised, thin border and soft glow in the card's own color (Joker gold, Data & AI teal, Mobile purple, IoT orange, Web blue; stronger in dark mode). No red: Wassim did not like the red border (2026-12-16).
- Card sizes inside a card use `cqi` units so one design scales from phone to desktop.
- **Card table redesign (asked by Wassim 2026-12-16):** the Joker is 1.12x wider (`--k`) and floats a little above the hand, with a gold glow and a gold shine that crosses it every 7 s. A click picks the lens **and** turns the card over; a second click or Esc turns it back; nothing is turned when the page opens. The back: a lattice in the card's own color around a cream panel with facts counted from the JSON (projects and jobs of that lens, a stat of 0 is left out; up to 4 skills + "+N" on big cards; the Joker: all projects, jobs, skills and the four suits). The back is `aria-hidden`; the same facts are in the button's `aria-describedby`. Mouse hover: 3D tilt toward the pointer, a soft light that follows it, a glow in the card's color. Around the hand: a soft light in the active card's color, paper grain (`--grain`, an SVG noise tile), gold arcs, sparkles and faint suits (`TableDecor`). Under the hand: label (+ `motto`, the Joker's) on one line, tagline below. Phones keep the fan; the turned card grows 1.15x.

**Page details:**
- Eyebrow above the hand: mono text in a red pill with a thin line on each side. Filled red in light mode, red outline in dark mode.
- Below the hand: gold line, gold star, gold line. Then the active card's tagline.
- Background: faint sweeping arcs (CSS gradients, no image file); paper grain only on the card table and card faces.
- Header: light/dark switch (pill track, sliding knob, sun/moon).

**Project scroll (detail view):** chosen by Wassim on 2026-12-15, an exception to the card-table look. Clicking a project card opens it as a holographic papyrus scroll: a glass screen with a cyan glow and a faint grid, between two detailed SVG handles (`ScrollHandle`, modeled on `docs/design/` reference style: domed gold top, stacked gold and glowing cyan rings, glass body with light strips, gold spiral bands, a shield with the active lens symbol, pointed gold tip). It follows the theme: pale glass with ink text in light mode, glowing dark glass in dark mode (Wassim asked for this on 2026-12-16). Tokens: `--holo-*`. **Lens colors (asked by Wassim 2026-12-22; design, layout and animations unchanged):** the scroll color and symbol follow the active lens (`data-lens` on the dialog, set by `ProjectList`): Data & AI teal ♦, Mobile purple ♥, IoT orange ♣, Web blue ♠, Joker gold with a crown (`LensSymbol` in `CardIcon.tsx`; suits drawn in SVG, not Unicode). Only `--holo-lens` changes per lens; pillar lights and glass, glow, frame borders, section titles, icons, background tint and Close are mixed from it on `.holo-scroll`. The symbol is on both pillar emblems and in the middle of the divider. Measured contrast (2026-12-22): titles 6.1:1 or more, body text 13.5:1 or more, both themes. Panels show only JSON fields (overview, screenshots, what I did, results + caveat, timeline + status, stack): never invented objectives or progress %. Empty `screenshots` show placeholder frames. Opening sequence (asked by Wassim 2026-12-16, an exception to the 200-250ms motion rule): 1 s, CSS only (`holo-roll`, `holo-turn`, `holo-reveal` in `app/globals.css`). The right handle starts next to the left one and rolls out turning; the page is revealed under it with the same timing and curve; cyan trail and sparks; one glow pulse at the end. Content never scales. Reduced motion: opens without it.

**Spacing:** 4px base (Tailwind default scale). Components use small steps; sections are generous (64-128px apart). Body text max about 68 characters per line.

**Motion:** short transitions (200-250ms) on lift and glow only. Hover lift only on devices that hover. With `prefers-reduced-motion`, same layout, no animation. Exception (Wassim, 2026-12-16): the hero cards turn over in 550 ms, tilt toward the mouse, and the Joker shine loops; CSS only. With reduced motion the card still turns, at once, with no tilt and no shine.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS. Deploy on Vercel.
- All content lives in **Supabase** (Postgres), edited in the admin dashboard at `/admin`. `content/profile.json` is gone; "the JSON" below means this content (same shape: `lib/content-source.ts` builds it from the tables, `lib/profile.ts` checks it). Components read it with `await getProfile(locale)`. Never hard-code public copy in components.
- Contact = mailto + LinkedIn + a contact form (messages go to the admin inbox; no email is sent).

## Data and admin (added 2026-12-16 at Wassim's request)
- Supabase project `wassim-portfolio-db` (free, region fra1), made through the Vercel Marketplace and linked to the Vercel project; env vars come from it (`vercel env pull` gives `.env.local`). The secret key is used only in server code (`lib/supabase/service.ts`, `server-only`); never import it in a client component.
- Schema in `supabase/migrations/` (numbered; never edit an applied one, add a new file). `node scripts/db.mjs migrate | seed [--force] | create-admin | status`. `seed` loads `supabase/seed/profile.json` (the old JSON; only for an empty database). `create-admin` reads `ADMIN_EMAIL` / `ADMIN_PASSWORD` from the environment.
- Security: RLS on every table. The public reads only published content. Messages and analytics events are written only by the server with the secret key. Admins are in `private.admins` (schema not exposed by the API); `private.is_admin()` guards the policies. Public sign-up is blocked by a trigger (only `private.allowed_emails`). Every admin page and server action calls `requireAdmin()` (`lib/admin/auth.ts`); `proxy.ts` only refreshes the session and redirects.
- Content is cached (`use cache`, tag `content`, `cacheLife("max")`); an admin save calls `updateTag`. A change made straight in the database (SQL, `db.mjs seed`) shows only after the next deploy or admin save.
- An admin save builds the whole site in memory with the change and runs the site checks (`buildProfiles`) first; if they fail, nothing is written. Put new content rules in `check()` in `lib/profile.ts` so the admin enforces them too.
- Analytics: our own, privacy-friendly. No cookies, no IP stored; a visitor is a daily-rotating hash. Skips Do Not Track / GPC, bots, localhost and the admin's browser. `app/(en)/api/collect/route.ts` + `components/Tracker.tsx`.
- Admin UI labels are English and live in the admin components (only Wassim sees them); public copy stays in the database, English and French.
- Admin styles: `app/(admin)/admin/admin.css` is unlayered, so a Tailwind utility on an element with an `admin-*` class loses when both set the same property; put the rule in admin.css instead.

## Rules
1. **Accuracy first.** Use only facts in the content (Supabase, seeded from the old JSON). Anything under `unconfirmed` must not appear on the site. Do not invent metrics, users, links or dates. If something is missing, leave a visible `TODO:` in the JSON and ask.
2. Keep the model metrics caveat next to the X-ray numbers.
3. Be honest about status: Tamrino is a working demo with invented data, not published; its code is private, so never link to it. Neapolis: only the 2023 customer app is on Google Play; the 2026 rebuild is an unpublished demo with invented data, and its code is private.
4. Accessible: semantic HTML, keyboard-navigable cards, `prefers-reduced-motion` respected, contrast AA, visible focus.
5. Fast: no heavy libraries for simple effects. Images through `next/image`. Lighthouse 90+.
6. English copy (B1-friendly: short sentences, plain words). French lives under `fr` in the JSON (same keys and order; left-out fields stay English); any new string needs both. Keep strings in the JSON.
7. Small commits, one concern each. Run `npm run lint` and `npm run build` before saying a task is done.

## Commands
- `npm run dev` - local server
- `npm run build` - production build
- `npm run lint`

- `npm run dev` from a phone on the home Wi-Fi works thanks to `allowedDevOrigins` in `next.config.ts`; restart the dev server after config changes.

## Sections (in order)
Hero (card hand) - Selected work - How I work - Experience - Skills - Education & certifications - Contact.
- How I work (`#how-i-work`): three sentences in `how_i_work.points`, written by Claude from JSON facts (2026-12-16); Wassim may reword them.
- Education shows the final grades (`grade` in the JSON); Wassim approved this.
- Skills section also shows `soft_skills` (redesigned 2026-12-16 at Wassim's request, `components/skills/SoftSkills.tsx`): kicker "Soft skills", heading `soft_title` ("The Human Side of My Work"), subtitle `soft_intro`. A constellation on screens 64rem and up: printed tiles in the Joker's gold (Lucide icon from `SOFT_ICONS` in `lib/skill-icons.ts`, the build fails if one is missing) on an oval around a gold star, joined by thin gold lines; hovering a tile lights its line. Smaller screens: centered rows (2 columns on phones), no lines. All tiles the same size: the JSON has no ranking (Wassim chose this).
- Footer after Contact (in `app/layout.tsx`).

## Status (2026-12-16, all sections built)
- **Done:** project setup, typed loader, design tokens, header with light/dark switch, Hero (name, intro, Contact / View work buttons, card hand with `?lens=` in the URL). Selected work (`#work`: projects matching the active lens first, others dimmed; every card opens its project scroll; metrics and caveat share one panel). Experience (`#experience`: jobs matching the lens first, others dimmed; jobs link to their project card via `project`. Redesigned 2026-12-16 at Wassim's request: summary line "8 roles · 5 in tech · 3 hands-on" for the whole career (hands-on = jobs tagged only `joker`); a gold center line with jobs alternating left and right (each spans two grid rows, so the sides interleave), phones one column with the line on the left; start year on the line when it changes; job length counted from the English dates, both months included like a CV ("Jan 2020 - Feb 2020" = 2 months; the build fails if a date is not "Mon YYYY - Mon YYYY"). Tech jobs wear the color and suit of their first card, hands-on jobs are gold with a star.) Skills (`#skills`: JSON groups; skills matching the lens marked in its color via `skill_lenses`; soft skills below). `content/profile.json` fully updated from the "All Informations of Wassim Amdouni" PDF.
- **Also done:** Education & certifications (`#education`, same for every lens; redesigned 2026-12-16 at Wassim's request: summary line "2 degrees · 3 certifications · 2 clubs · 3 languages" (`.stat-line`, shared with Experience; no diamonds under 30rem so a wrapped line never starts with one); degrees as framed diplomas (double gold frame, gold corners, cap icon, final grade in a gold seal with ink text; the seal sits beside the text only when the diploma is 30rem+ wide, a container query); a "Learning path": certifications and clubs grouped by start year, read from the English dates (certs "Mon - Mon YYYY", clubs "YYYY - YYYY", the build fails otherwise; clubs have no month so they come last in their year); languages on a CEFR track A1-C2 with a star marker). Contact (`#contact`: mailto + LinkedIn, no phone; the contact form came later, see Data and admin). Site footer (name, city, credit, back to top). Copy in `education_section`, `contact_section`, `footer`.
- **Open TODO:** company logos for Experience (placeholder tiles with initials until `logo` is set). Wassim can now upload them in the admin (Media, folder `companies`) and pick them on each job.
- **Open TODO:** project screenshots. Every project has no screenshots, so the scroll shows placeholder frames. Wassim can upload them in the admin (Media, folder `projects`) and add them on each project.
- **Admin dashboard (2026-12-16):** built and tested locally (40 browser checks; a signed-in non-admin is refused everywhere, 21 checks). Live since 2026-12-16. Wassim created his own admin account on 2026-12-16 with `create-admin` (Claude never saw the password).
- **Also done (metadata + speed):** title, description, Open Graph / Twitter tags (copy in `site` in the JSON), generated OG image (`components/OgImage.tsx`, one per language: `app/(en)/opengraph-image.tsx`, `app/(fr)/fr/opengraph-image.tsx`; fonts in `assets/fonts/`), favicon `app/icon.svg` + `app/apple-icon.tsx`, `sitemap.xml`, `robots.txt`. Lighthouse (local, production build): mobile Performance 93-100 (noisy on this PC), Accessibility, Best practices, SEO 100; desktop 100 in all four.
- **Lighthouse on live / after the French release (2026-12-16):** mobile Performance 99, others 100 (LCP 1.2 s, TBT 100 ms, CLS 0); desktop 100 in all five. Card-name check passes.
- **Lighthouse on live /fr (2026-12-16):** mobile Performance 99, others 100 (LCP 1.1 s, TBT 130 ms, CLS 0); desktop 100 in all five. It flagged the hero cards (WCAG 2.5.3): their name is now the printed short name, the full title is `aria-describedby`.
- **Lighthouse on the live site (2026-12-16, one run each):** mobile Performance 99, Accessibility, Best practices, SEO, Agentic Browsing 100 (LCP 1.2 s, TBT 120 ms, CLS 0); desktop 100 in all five (LCP 0.3 s, TBT 0 ms, CLS 0).
- **Lighthouse on live / after the scroll opening animation (2026-12-16, one run each):** mobile 100 in all five (LCP 1.1 s, TBT 50 ms, CLS 0); desktop Performance 99, others 100 (LCP 0.4 s, TBT 80 ms, CLS 0.001). The animation runs only when a scroll opens, so it does not touch page load.
- **Lighthouse on live /fr after the scroll opening animation (2026-12-16, one run each):** mobile Performance 98, others 100 (LCP 1.2 s, TBT 160 ms, CLS 0); desktop 100 in all five (LCP 0.3 s, TBT 0 ms, CLS 0).
- **Lighthouse on live / and /fr after the Skills redesign and tech icons (2026-12-16, one run each):** / mobile Performance 99, others 100 (LCP 1.2 s, TBT 90 ms, CLS 0), desktop 100 in all five (LCP 0.3 s, TBT 0 ms); /fr mobile Performance 98, others 100 (LCP 1.1 s, TBT 150 ms, CLS 0), desktop 100 in all five (LCP 0.3 s, TBT 0 ms).
- **Lighthouse on live / and /fr after the Canva icon fix (2026-12-16, one run each):** / mobile Performance 99, others 100 (LCP 1.2 s, TBT 110 ms, CLS 0), desktop 100 in all five (LCP 0.3 s, TBT 0 ms); /fr mobile 100 in all five (LCP 1.1 s, TBT 60 ms, CLS 0), desktop 100 in all five (LCP 0.3 s, TBT 0 ms).
- **Lighthouse on live / and /fr after the card table redesign (2026-12-16):** / mobile 100 in all five (LCP 1.2 s, TBT 50 ms, CLS 0), desktop 100 in all five (LCP 0.4 s, TBT 0 ms, CLS 0); /fr desktop 100 in all five (LCP 0.3 s, TBT 0 ms, CLS 0); /fr mobile: others 100, Performance 81 on a first run (TBT 750 ms, noise on this PC), then 99 and 100 on two reruns (LCP 1.1 s, TBT 100 / 70 ms, CLS 0).
- **Lighthouse on live / and /fr after the own-color active card (2026-12-16, CSS-only change):** desktop 100 in all five on both (LCP 0.3 s, TBT 0 ms, CLS 0). Mobile, runs at normal CPU speed (benchmark about 3,200-3,500): / Performance 97 (LCP 1.2 s, TBT 200 ms), /fr 88 (LCP 1.1 s, TBT 470 ms), others 100, CLS 0. Later reruns were thrown out: the PC slowed to benchmark 1,000-1,800 (TBT 1.4-2.9 s). PageSpeed Insights API was over its daily quota. Mobile TBT is noisy on this PC; check again on a quiet machine or with PSI.
- **Lighthouse on live / and /fr after the Education redesign (2026-12-16, CPU benchmark 3,100-3,600, normal):** / mobile Performance 94 on a first run (TBT 270 ms), then 98 and 99 on two reruns (LCP 1.2 s, TBT 160 / 120 ms, CLS 0), others 100; / desktop 100 in all five (LCP 0.4 s, TBT 0 ms, CLS 0); /fr mobile 100 in all five (LCP 1.1 s, TBT 70 ms, CLS 0); /fr desktop 100 in all five (LCP 0.4 s, TBT 0 ms, CLS 0). The earlier /fr mobile 88 was the slow PC, not the site.
- **Lighthouse on live / and /fr after the admin release (Supabase content, contact form, tracker; 2026-12-16, CPU benchmark 3,300-3,550, normal):** / mobile Performance 98, others 100 (LCP 1.2 s, TBT 160 ms, CLS 0); / desktop 100 in all five (LCP 0.3 s, TBT 0 ms, CLS 0); /fr mobile 95 on a first run (TBT 250 ms), then 98 and 100 on two reruns (LCP 1.1 s, TBT 150 / 80 ms, CLS 0), others 100; /fr desktop 100 in all five (LCP 0.4 s, TBT 0 ms, CLS 0).
- **PageSpeed Insights on live / and /fr after the portfolio polish (2026-12-20, run by Wassim, one report each):** 100 in Performance, Accessibility, Best practices and SEO, Agentic Browsing 2/2, on both pages, mobile and desktop. Mobile: LCP 1.1 s, TBT 20 ms (/) and 70 ms (/fr), CLS 0; desktop: LCP 0.3 s, TBT 0 ms, CLS 0. Local Lighthouse runs the same day gave Performance 49-100 (CPU benchmark 1,450-1,950, unstable connection) and were thrown out: prefer https://pagespeed.web.dev over this PC.
- **PageSpeed Insights on live / and /fr after the 2026-12-22 changes (Joker default, hero intro per card, popup Close bar; run by Wassim):** mobile Performance 100 on both pages. Local Lighthouse the same day gave desktop 100 in all four on both pages, and Accessibility, Best practices, SEO 100 and CLS 0 on mobile; its mobile Performance (68 / 81, CPU benchmark 960-1,230) was thrown out.
- **Open TODO:** `site.url` in the JSON is empty until Wassim confirms the final address. Until then metadata uses the Vercel production URL (on Vercel) or localhost.
- **Content audit (2026-12-16):** every rendered string comes from the JSON; nothing from `unconfirmed` shows. Fixed then: "subscriptions" dropped from the Body Gym summary; Smart Room has no `date` (project `date` is optional: no date line, and the scroll's Timeline panel hides when there is no date and no status).
- **Open TODO:** Smart Room project dates. Add `date` to the project once Wassim confirms them.
- Speed rules: the lens is read with `useLens` (`useSyncExternalStore`, not `useSearchParams`), so sections prerender and only hydrate; a project scroll builds its content only while open.
- **French (2026-12-16):** English at `/`, French at `/fr`, both static. Each language has its own root layout (`app/(en)/layout.tsx`, `app/(fr)/layout.tsx`, both render `components/RootShell.tsx`) so `<html lang>` is right; the 404 is `app/global-not-found.tsx` (both languages). EN/FR switch in the header keeps `?lens=` (not the `#hash`: it is stale and made the page jump to Selected work). `getProfile(locale)` lays `fr` over English and fails the build on unknown keys, wrong list lengths or wrong ids. Skill groups and names are renamed with `fr.skill_group_names` / `fr.skill_names`. French text written by Claude: Wassim may reword it.
- **Next:** wait for Wassim.
- **Skills redesign (2026-12-16):** each group is printed like a hero card: top band, icon tile (Lucide, `lucide-react`), soft glow and corner index (suit + count) in the color of the card that owns the group (`skill_lenses.groups`; groups of no card are the Joker's gold + star). Every skill badge has an icon (the build fails otherwise), and the project badges (card and scroll Stack) use the same icons: names map to ids in `lib/skill-icons.ts` (English names). Official logos from Simple Icons, then Devicon for the ones Simple Icons removed (Java, Matplotlib, SQL Server, Windows, Heroku, Canva: only the C of its wordmark, cut out of the disk, because the full wordmark is unreadable at 15px; vendored in `lib/skill-icon-vendor.ts` by `scripts/gen-skill-icons.mjs`), and Lucide icons for skills with no single logo (SQL, NLP, Power BI, Office...). All are one cached sprite `/skill-icons.svg` (`app/(en)/skill-icons.svg/route.ts`: outside a route group it 404s), one color each (no brand hex colors). The largest group spans two columns on desktop. No entrance animation (motion rule).
- `skill_lenses` (which card each skill group or skill belongs to) is my categorization, not from the PDF: Wassim may adjust it.
- **Live:** https://wassim-amdouni-portofolio.vercel.app (Vercel project `wassim-amdouni-portofolio`, Hobby). Git remote `origin` = github.com/wassimamdouni/Portofolio; every push to `main` deploys to production, other branches make previews. The old v0 site is kept in that repo's history (merged 2026-12-16); its Vercel project `v0-wassim-resume` was deleted on 2026-12-16, so a push builds only the portfolio. `site.url` can stay empty: Vercel provides the production URL.
- **No custom domain.** `wassimamdouni.com` is not registered by anyone (about $11.90/yr). Wassim chose not to buy it and it was removed from the Vercel account (2026-12-16). Do not suggest buying it unless Wassim asks.

## Code graph setup (per computer)
The section below applies only where code-review-graph is installed. Its server config (`.mcp.json`), Claude Code hooks (`.claude/settings.json`), git hooks and graph data are not in git. If the graph tools are missing, use normal search and file reads. To set it up (Python 3.11+): install the `code-review-graph` package, then run `code-review-graph install --platform claude-code` and `code-review-graph build` in this repo, and restart Claude Code.

<!-- code-review-graph MCP tools -->
## MCP Tools: code-review-graph

**This project has a knowledge graph. Start with the code-review-graph
MCP tools to narrow scope, then read the source.** The graph is cheaper than scanning files and
gives you structural context (callers, dependents, test coverage) that file search cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes_tool(include_source=True, expand_neighbors=True)`
- **Understanding impact**: `get_impact_radius_tool` instead of manually tracing imports
- **Code review**: `detect_changes_tool` + `get_review_context_tool` instead of reading entire files
- **Finding relationships**: `query_graph_tool` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview_tool` + `list_communities_tool`

### Verify in the source

- Answer from `include_source=True, expand_neighbors=True`; read a file only if truncated.
- Do not change code from graph output alone: for any non-trivial change,
  read the implementation and the relevant tests before concluding.
- Verify the exact source when touching behavior, database logic, migrations, retries, fallbacks,
  recovery, or compatibility code.
- When the graph and the source disagree, the source wins. The graph may be stale.
- An empty graph result can mean "not indexed" or "not statically visible", not "does not exist".

### Key Tools

| Tool | Use when |
| ------ | ---------- |
| `detect_changes_tool` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context_tool` | Need source snippets for review — token-efficient |
| `get_impact_radius_tool` | Understanding blast radius of a change |
| `get_affected_flows_tool` | Finding which execution paths are impacted |
| `query_graph_tool` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes_tool` | Finding functions/classes by name or keyword |
| `get_architecture_overview_tool` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes_tool` for code review.
3. Use `get_affected_flows_tool` to understand impact.
4. Use `query_graph_tool` pattern="tests_for" to check coverage.
<!-- /code-review-graph MCP tools -->
