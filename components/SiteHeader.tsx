import { StarIcon } from "@/components/hero/CardIcon";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { SiteNav } from "@/components/SiteNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cvLink } from "@/lib/cv";
import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";

/** "Wassim Amdouni" -> "W. Amdouni": the name on narrow phones. */
function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first[0]}. ${rest.join(" ")}` : name;
}

/** Bar that stays at the top: name, section links, CV, language and theme. */
export async function SiteHeader({ locale }: { locale: Locale }) {
  const { ui, person, cv: cvFiles, visibility: show, experience_section, skills_section, contact_section } = await getProfile(locale);
  const cv = cvLink(cvFiles, locale, person.name);
  // A section hidden in the admin (Settings) takes its link with it.
  const links = [
    { href: "#work", label: ui.nav_work, show: show.work },
    { href: "#experience", label: experience_section.title, show: show.experience },
    { href: "#skills", label: skills_section.title, show: show.skills },
    { href: "#education", label: ui.nav_education, show: show.education },
    { href: "#contact", label: contact_section.title, show: show.contact },
  ].filter((link) => link.show);

  return (
    <header className="site-header">
      <a href="#content" className="skip-link">
        {ui.skip_link}
      </a>
      <div className="site-header-row">
        {/* No element has the id "top": the browser then scrolls to the very top. */}
        <a href="#top" className="site-brand">
          <StarIcon className="site-brand-star" />
          {/* Narrow phones show the short name; screen readers always get the full one. */}
          <span className="site-brand-name">{person.name}</span>
          <span className="site-brand-short" aria-hidden="true">
            {shortName(person.name)}
          </span>
        </a>
        <SiteNav
          links={links}
          label={ui.nav_label}
          menuLabel={ui.menu_button}
          cv={cv && { ...cv, label: ui.cv_button }}
          languages={<LanguageSwitch locale={locale} label={ui.language_switch} names={ui.language_names} />}
        />
        <div className="site-header-tools">
          {/* On narrow phones this one hides: the same switch is in the menu. */}
          <div className="site-header-lang">
            <LanguageSwitch locale={locale} label={ui.language_switch} names={ui.language_names} />
          </div>
          <ThemeToggle label={ui.theme_toggle} />
        </div>
      </div>
    </header>
  );
}
