// Site text sections (the "sections" table) as the admin shows them.

export const TEXT_SECTIONS: { key: string; title: string; description: string }[] = [
  { key: "hero", title: "Hero", description: "Intro, buttons and the words on the card backs." },
  { key: "work", title: "Selected work", description: "Titles and labels of the projects section and the scrolls." },
  { key: "how_i_work", title: "How I work", description: "The three sentences." },
  { key: "experience_section", title: "Experience", description: "Titles and the summary line." },
  { key: "skills_section", title: "Skills", description: "Titles, and the soft skills heading." },
  { key: "education_section", title: "Education", description: "Titles, labels and the summary line." },
  { key: "contact_section", title: "Contact", description: "Heading, links and every text of the contact form." },
  { key: "footer", title: "Footer", description: "Credit line and “back to top”." },
  { key: "ui", title: "Header", description: "The menu, the CV button, and the theme and language switches." },
  { key: "not_found", title: "404 page", description: "Shown for an unknown address." },
];

/** Keys with no French version. */
export const SAME_IN_EVERY_LANGUAGE = ["email", "linkedin", "url"];

/** "cta_contact" -> "Cta contact"; a few clearer names. */
const NAMES: Record<string, string> = {
  cta_contact: "Contact button",
  cta_work: "Work button (shown while there is no CV)",
  cv_button: "CV button",
  og_alt: "Social image alt text",
  title: "Title",
  description: "Description",
  url: "Site address",
  linkedin: "LinkedIn link",
};

export function fieldName(key: string): string {
  if (NAMES[key]) return NAMES[key];
  const words = key.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
