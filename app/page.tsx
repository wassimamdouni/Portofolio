import { Hero } from "@/components/hero/Hero";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <Work />
    </main>
  );
}
