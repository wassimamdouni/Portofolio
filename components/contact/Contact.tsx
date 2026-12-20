import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";
import { ContactForm } from "./ContactForm";

/** "Contact": email (mailto), LinkedIn, and a form that lands in the admin inbox. */
export async function Contact({ locale }: { locale: Locale }) {
  const { contact_section: copy, person } = await getProfile(locale);
  const [emailUser, emailDomain] = person.email.split("@");

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-10 md:py-14"
    >
      <div className="eyebrow">
        <h2 id="contact-title" className="eyebrow-pill">
          {copy.title}
        </h2>
      </div>

      <div className="contact-panel mx-auto mt-10 max-w-3xl md:mt-12">
        <p className="font-display text-3xl font-bold tracking-tight md:text-4xl">{copy.heading}</p>
        <p className="mt-3 max-w-[68ch] text-base text-muted md:text-lg">{copy.intro}</p>

        <ul role="list" className="mt-8 grid gap-4 sm:grid-cols-2">
          <li>
            <a href={`mailto:${person.email}`} className="contact-link">
              <MailIcon />
              <span className="min-w-0">
                <span className="block font-mono text-sm tracking-wider text-muted uppercase">
                  {copy.email_label}
                </span>
                {/* Break before the @ on narrow phones, not in the middle of a word. */}
                <span className="mt-0.5 block font-medium [overflow-wrap:anywhere]">
                  {emailUser}
                  <wbr />@{emailDomain}
                </span>
              </span>
            </a>
          </li>
          <li>
            <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className="contact-link">
              <ChatIcon />
              <span className="min-w-0">
                <span className="block font-mono text-sm tracking-wider text-muted uppercase">
                  {copy.linkedin_label}
                </span>
                <span className="mt-0.5 block font-medium">
                  {copy.linkedin_text}
                  <span className="sr-only"> ({copy.new_tab})</span>
                </span>
              </span>
            </a>
          </li>
        </ul>

        <ContactForm copy={copy} locale={locale} />
      </div>
    </section>
  );
}

function MailIcon() {
  return (
    <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </svg>
  );
}
