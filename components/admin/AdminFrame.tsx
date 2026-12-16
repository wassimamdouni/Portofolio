"use client";

import {
  BarChart3, Briefcase, FolderKanban, GraduationCap, Image as ImageIcon, Inbox, LayoutDashboard,
  Menu, Settings, Sparkles, Spade, Type, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NO_TRACK_KEY } from "@/lib/track";

const GROUPS = [
  {
    label: "Insights",
    links: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/inbox", label: "Inbox", icon: Inbox, badge: true },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/content/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/content/experience", label: "Experience", icon: Briefcase },
      { href: "/admin/skills", label: "Skills", icon: Sparkles },
      { href: "/admin/education", label: "Education", icon: GraduationCap },
      { href: "/admin/content/cards", label: "Hero cards", icon: Spade },
      { href: "/admin/text", label: "Site text", icon: Type },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
    ],
  },
  {
    label: "Site",
    links: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

/** Which menu entry a page belongs to (sub-pages light up their section). */
function isCurrent(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/skills") return pathname.startsWith("/admin/skills") || /^\/admin\/content\/(skills|skill_groups|soft_skills)/.test(pathname);
  if (href === "/admin/education") return pathname.startsWith("/admin/education") || /^\/admin\/content\/(education|certifications|clubs|languages)/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The dashboard frame: menu (a drawer under 64rem), top bar and page. */
export function AdminFrame({ inboxBadge, footer, children }: { inboxBadge: ReactNode; footer: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // The owner's own visits must not count in the analytics.
  useEffect(() => {
    try {
      localStorage.setItem(NO_TRACK_KEY, "1");
    } catch {}
  }, []);
  // The drawer closes when a link is followed (below) and with Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="admin">
      <aside id="admin-side" className="admin-side" data-open={open || undefined} aria-label="Admin menu">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="admin-brand">
            <span className="admin-brand-mark" aria-hidden="true">★</span>
            <span>
              Portfolio
              <small>Control center</small>
            </span>
          </Link>
          <button type="button" className="admin-icon-btn admin-side-close mr-3" onClick={() => setOpen(false)} aria-label="Close menu">
            <X aria-hidden="true" />
          </button>
        </div>
        <nav className="admin-nav" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          {/* The path is known only at request time: the links render at once, the highlight follows. */}
          <Suspense fallback={<NavLinks pathname={null} inboxBadge={inboxBadge} />}>
            <CurrentNavLinks inboxBadge={inboxBadge} />
          </Suspense>
        </nav>
        {footer}
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <button type="button" className="admin-menu-button" aria-expanded={open} aria-controls="admin-side" onClick={() => setOpen(true)}>
            <Menu size={18} aria-hidden="true" />
            <span className="sr-only">Open menu</span>
          </button>
          <div className="ml-auto">
            <ThemeToggle label="Dark mode" />
          </div>
        </header>
        <main id="main" className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}

function CurrentNavLinks({ inboxBadge }: { inboxBadge: ReactNode }) {
  return <NavLinks pathname={usePathname()} inboxBadge={inboxBadge} />;
}

function NavLinks({ pathname, inboxBadge }: { pathname: string | null; inboxBadge: ReactNode }) {
  return GROUPS.map((group) => (
    <div key={group.label} className="admin-nav-group">
      <p className="admin-nav-label">{group.label}</p>
      <ul role="list">
        {group.links.map(({ href, label, icon: Icon, badge }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname && isCurrent(pathname, href) ? "page" : undefined}>
              <Icon className="admin-nav-icon" aria-hidden="true" />
              {label}
              {badge && inboxBadge}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}
