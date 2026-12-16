import { requireAdmin } from "@/lib/admin/auth";

/** Number of unread messages next to "Inbox". Nothing when there are none. */
export async function UnreadBadge() {
  const { db } = await requireAdmin();
  const { count } = await db.from("messages").select("id", { count: "exact", head: true }).eq("status", "unread");
  if (!count) return null;
  return (
    <span className="admin-badge">
      {count}
      <span className="sr-only"> unread</span>
    </span>
  );
}
