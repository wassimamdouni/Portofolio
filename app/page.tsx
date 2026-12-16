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
    </main>
  );
}
