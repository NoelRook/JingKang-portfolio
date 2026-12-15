"use client";

import Link from "next/link";
import { useState } from "react";
import type { RoomContent } from "./content";
import { WINDOWS } from "./desktop";
import { DISPLAYS } from "./layout";
import { LeaveButton, OnScreen } from "./OnScreen";

type WindowId = keyof typeof WINDOWS;

const ICON =
  "flex w-16 cursor-pointer flex-col items-center gap-1 rounded-lg p-1 text-center text-xs text-paper no-underline hover:bg-paper/20 hover:text-paper aria-pressed:bg-paper/20 @xl:w-24 @xl:p-2";

export const DESKTOP_CLASS = "bg-[#4a5f52]";

/** What the monitor shows: icons that each open a window, with About already open. */
export function MockDesktop({
  content,
  leaveLabel,
  onProject,
  onClose,
}: {
  content: RoomContent;
  leaveLabel: string;
  onProject: (index: number) => void;
  onClose: () => void;
}) {
  const [open, setOpen] = useState<WindowId | null>("about");

  return (
    <OnScreen display={DISPLAYS.pc} title="Computer" className={DESKTOP_CLASS} onClose={onClose}>
      <Desktop content={content} leaveLabel={leaveLabel} open={open} onSelect={setOpen} onProject={onProject} onClose={onClose} />
    </OnScreen>
  );
}

/** The desktop itself, also rendered once at load to make the monitor's picture. */
export function Desktop({
  content,
  leaveLabel,
  open,
  onSelect,
  onProject,
  onClose,
}: {
  content: RoomContent;
  leaveLabel: string;
  open: WindowId | null;
  onSelect: (id: WindowId | null) => void;
  onProject: (index: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 @xl:flex-row">
          <ul
            aria-label="Desktop icons"
            className="flex shrink-0 flex-wrap content-start gap-1 @xl:flex-col @xl:flex-nowrap @xl:overflow-y-auto"
          >
            {(Object.keys(WINDOWS) as WindowId[]).map((id) => (
              <li key={id}>
                <button type="button" aria-pressed={open === id} onClick={() => onSelect(id)} className={ICON}>
                  <span
                    aria-hidden
                    className="flex size-10 items-center justify-center rounded-[10px] shadow-sm"
                    style={{ background: WINDOWS[id].colour }}
                  >
                    <svg viewBox="0 0 24 24" className="size-6 fill-white">
                      <path d={WINDOWS[id].icon} />
                    </svg>
                  </span>
                  {WINDOWS[id].title}
                </button>
              </li>
            ))}
          </ul>

          {open && (
            <section
              aria-labelledby="window-title"
              className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-cream shadow-lg"
            >
              <header className="flex items-center justify-between border-b border-line bg-paper px-4 py-2">
                <h2 id="window-title" className="font-bold">
                  {WINDOWS[open].title}
                </h2>
                <button
                  type="button"
                  aria-label="Close window"
                  onClick={() => onSelect(null)}
                  className="cursor-pointer rounded px-2 hover:bg-line"
                >
                  ✕
                </button>
              </header>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {open === "about" && (
                  // The landing page. The name is large so it can be read on the monitor from the desk.
                  <div className="mb-4 flex items-center gap-5 border-b border-line pb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element -- painted onto the monitor's picture, so it must be a plain img */}
                    <img src="/jk-photo.jpg" alt={content.title} className="size-24 shrink-0 rounded-full border border-line object-cover" />
                    <div>
                      <p className="font-display text-4xl leading-tight font-bold">{content.title}</p>
                      <p className="text-sm text-muted">{content.tagline}</p>
                      <p className="mt-2 text-ink italic">{content.room}</p>
                    </div>
                  </div>
                )}
                {open === "projects" ? (
                  <ul className="space-y-3">
                    {content.projects.map((project, index) => (
                      <li key={project.slug}>
                        <Link
                          href={`/projects/${project.slug}`}
                          onClick={(event) => {
                            // A plain click shows it on the shelf. Others, such as "open in new tab", use its page.
                            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                            event.preventDefault();
                            onProject(index);
                          }}
                        >
                          {project.title}
                        </Link>
                        <p className="text-sm">{project.summary}</p>
                      </li>
                    ))}
                    {content.projects.length === 0 && <li>Projects are on the way.</li>}
                  </ul>
                ) : (
                  content[open]
                )}
              </div>
            </section>
          )}
        </div>
      <footer className="flex justify-end bg-[#2c3a32] px-3 py-2">
        <LeaveButton label={leaveLabel} onClick={onClose} />
      </footer>
    </div>
  );
}
