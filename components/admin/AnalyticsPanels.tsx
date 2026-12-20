import type { ReactNode } from "react";
import type { Analytics, Count } from "@/lib/admin/analytics";
import { CARD_NAMES } from "@/lib/admin/entities";
import { BarList } from "./charts/BarList";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

function country(code: string): string {
  if (!code) return "Unknown";
  try {
    return countryNames.of(code) ?? code;
  } catch {
    return code;
  }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      <div className="admin-panel-body">{children}</div>
    </section>
  );
}

const rows = (list: Count[], label: (name: string) => ReactNode) => list.map((c) => ({ key: c.name || "-", label: label(c.name), n: c.n }));

/** Every breakdown of the analytics, as ranked bars. */
export function AnalyticsPanels({ data, projectTitles, only }: { data: Analytics; projectTitles: Record<string, string>; only?: "overview" }) {
  const pages = (
    <Panel title="Most visited pages">
      <BarList items={rows(data.pages, (p) => (p === "/" ? "/ (English)" : p === "/fr" ? "/fr (French)" : p))} empty="No page views yet." />
    </Panel>
  );
  const projects = (
    <Panel title="Most opened projects" note="Project scrolls opened">
      <BarList items={rows(data.projects, (id) => projectTitles[id] ?? id)} empty="No project opened yet." />
    </Panel>
  );
  const referrers = (
    <Panel title="Traffic sources" note="The site visitors came from">
      <BarList items={rows(data.referrers, (r) => r || "Direct or unknown")} empty="No visits yet." />
    </Panel>
  );
  const devices = (
    <Panel title="Devices">
      <BarList items={rows(data.devices, cap)} empty="No visits yet." />
    </Panel>
  );
  if (only === "overview") {
    return (
      <div className="admin-grid admin-grid-2">
        {pages}
        {referrers}
        {devices}
        {projects}
      </div>
    );
  }
  return (
    <div className="admin-grid admin-grid-3">
      {pages}
      {projects}
      {referrers}
      {devices}
      <Panel title="Browsers">
        <BarList items={rows(data.browsers, (b) => b)} empty="No visits yet." />
      </Panel>
      <Panel title="Operating systems">
        <BarList items={rows(data.os, (o) => o)} empty="No visits yet." />
      </Panel>
      <Panel title="Countries" note="From the network, never stored as an address">
        <BarList items={rows(data.countries, country)} empty="No visits yet." />
      </Panel>
      <Panel title="Languages">
        <BarList items={rows(data.locales, (l) => (l === "fr" ? "French page" : "English page"))} empty="No visits yet." />
      </Panel>
      <Panel title="Cards picked" note="Hero cards visitors clicked">
        <BarList items={rows(data.picks, (l) => CARD_NAMES[l] ?? l)} empty="No card picked yet." />
      </Panel>
      <Panel title="Cards in shared links" note="Visits that arrived with a ?lens= link">
        <BarList items={rows(data.lenses, (l) => CARD_NAMES[l] ?? l)} empty="No visits with a card in the link." />
      </Panel>
    </div>
  );
}
