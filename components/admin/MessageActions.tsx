"use client";

import { Archive, ArchiveRestore, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { deleteMessage, setMessageStatus, type ActionState } from "@/lib/admin/actions";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toaster";

/** Actions on the open message. Opening an unread message marks it read. */
export function MessageActions({ id, status, email, name, closeHref }: { id: string; status: string; email: string; name: string; closeHref: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  const run = (job: () => Promise<ActionState>, after?: () => void, quiet = false) =>
    start(async () => {
      const result = await job();
      if (result.message && (!quiet || !result.ok)) toast(result.message, result.ok ? "ok" : "error");
      if (result.ok) {
        after?.();
        router.refresh();
      }
    });

  useEffect(() => {
    if (status === "unread") run(() => setMessageStatus(id, "read"), undefined, true);
    // Only when a different message opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="flex flex-wrap gap-2">
      <a className="admin-btn" data-size="sm" data-variant="primary" href={`mailto:${email}?subject=${encodeURIComponent(`Re: your message on my portfolio`)}`}>
        <Reply size={16} aria-hidden="true" /> Reply by email
      </a>
      {status !== "unread" ? (
        <button type="button" className="admin-btn" data-size="sm" disabled={pending} onClick={() => run(() => setMessageStatus(id, "unread"))}>
          <Mail size={16} aria-hidden="true" /> Mark unread
        </button>
      ) : (
        <button type="button" className="admin-btn" data-size="sm" disabled={pending} onClick={() => run(() => setMessageStatus(id, "read"))}>
          <MailOpen size={16} aria-hidden="true" /> Mark read
        </button>
      )}
      {status === "archived" ? (
        <button type="button" className="admin-btn" data-size="sm" disabled={pending} onClick={() => run(() => setMessageStatus(id, "read"))}>
          <ArchiveRestore size={16} aria-hidden="true" /> Move to inbox
        </button>
      ) : (
        <button type="button" className="admin-btn" data-size="sm" disabled={pending} onClick={() => run(() => setMessageStatus(id, "archived"), () => router.push(closeHref))}>
          <Archive size={16} aria-hidden="true" /> Archive
        </button>
      )}
      <ConfirmButton
        className="admin-btn"
        title="Delete this message?"
        text={<>The message from {name} will be deleted for good. Archive it instead to keep it.</>}
        disabled={pending}
        onConfirm={() => run(() => deleteMessage(id), () => router.push(closeHref))}
      >
        <Trash2 size={16} aria-hidden="true" /> <span className="text-accent">Delete</span>
      </ConfirmButton>
    </div>
  );
}
