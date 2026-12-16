import { ExternalLink, LogOut } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { AdminFrame } from "@/components/admin/AdminFrame";
import { UnreadBadge } from "@/components/admin/UnreadBadge";
import { signOut } from "@/lib/admin/actions";

// The dashboard frame: menu, top bar and page. It holds no data itself, so
// it renders at once; each page checks the admin on the server
// (requireAdmin) behind its own loading state.

export default function PanelLayout({ children }: { children: ReactNode }) {
  const footer = (
    <div className="admin-side-foot">
      <a href="/" target="_blank" rel="noopener noreferrer">
        <ExternalLink size={18} aria-hidden="true" className="admin-nav-icon" />
        View the site
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <form action={signOut}>
        <button type="submit">
          <LogOut size={18} aria-hidden="true" className="admin-nav-icon" />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <AdminFrame
      footer={footer}
      inboxBadge={
        <Suspense fallback={null}>
          <UnreadBadge />
        </Suspense>
      }
    >
      {children}
    </AdminFrame>
  );
}
