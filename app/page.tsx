import { Contact } from "@/components/contact/Contact";
import { Education } from "@/components/education/Education";
import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { Skills } from "@/components/skills/Skills";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <Work />
      <Experience />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
}
