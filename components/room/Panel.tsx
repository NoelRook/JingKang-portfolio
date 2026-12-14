"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A window over the room. Escape, the close button or a click outside closes it. */
export function Panel({
  title,
  className,
  onClose,
  children,
}: {
  title: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className={`m-auto max-h-[85dvh] w-[min(92vw,44rem)] overflow-hidden text-ink backdrop:bg-ink/40 ${className}`}
    >
      {children}
    </dialog>
  );
}

/** Closes the panel it is in. */
export function CloseButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={(event) => event.currentTarget.closest("dialog")?.close()}
      className={`cursor-pointer rounded-full border border-line bg-paper px-4 py-1 text-sm text-ink hover:bg-cream ${className}`}
    >
      {label}
    </button>
  );
}
