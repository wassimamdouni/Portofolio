"use client";

import { useId, useRef, type ReactNode } from "react";

/**
 * A button that asks before a destructive action. The native <dialog> traps
 * focus, closes with Esc and returns focus to the button.
 */
export function ConfirmButton({
  title,
  text,
  confirmLabel = "Delete",
  onConfirm,
  children,
  className = "admin-icon-btn",
  label,
  disabled,
}: {
  title: string;
  text: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  children: ReactNode;
  className?: string;
  /** Accessible name when the button shows only an icon. */
  label?: string;
  disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button type="button" className={className} aria-label={label} title={label} disabled={disabled} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog ref={dialog} className="admin-dialog" aria-labelledby={titleId}>
        <div className="admin-dialog-body">
          <h2 id={titleId}>{title}</h2>
          <div className="mt-2 text-muted">{text}</div>
        </div>
        <div className="admin-dialog-foot">
          <button type="button" className="admin-btn" autoFocus onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn"
            data-variant="primary"
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
