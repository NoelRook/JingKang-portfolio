"use client";

import { useEffect, useRef } from "react";
import type { RoomProject } from "./content";

/**
 * A project's write-up, beside its cover on wide windows and below it on narrow
 * ones. The split follows projectView in layout.ts, which leaves room for it.
 */
export function ProjectPopup({ project, onClose }: { project: RoomProject; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={project.title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="mx-auto mt-auto mb-0 h-[64dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-2xl border border-line bg-cream p-0 text-ink shadow-2xl backdrop:bg-ink/15 wide:my-auto wide:mr-[3vw] wide:ml-auto wide:h-[86dvh] wide:w-[50vw] wide:rounded-2xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-paper px-6 py-3 text-sm">
          <a href={`/projects/${project.slug}`} target="_blank" rel="noopener">
            Open as a page (new tab)
          </a>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="shrink-0 cursor-pointer rounded-full border border-line bg-cream px-4 py-1 hover:bg-line"
          >
            Close
          </button>
        </header>
        {/* Focusable so that the arrow keys can scroll it. */}
        <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto p-6">
          {project.details}
        </div>
      </div>
    </dialog>
  );
}
