"use client";

import type { RoomContent } from "./content";
import { DISPLAYS } from "./layout";
import { LeaveButton, OnScreen } from "./OnScreen";
import { APPS, PHONE_CORNER, WALLPAPER } from "./phone";

/** What the phone shows: an app icon for each way to get in touch. */
export function PhoneScreen({ links, onClose }: { links: RoomContent["links"]; onClose: () => void }) {
  return (
    <OnScreen display={DISPLAYS.phone} title="Contact" corner={PHONE_CORNER} className="text-paper" onClose={onClose}>
      <div
        className="flex h-full flex-col items-center p-4 pt-10"
        style={{ background: `linear-gradient(${WALLPAPER.join(", ")})` }}
      >
        <h2 className="text-2xl font-bold">Contact</h2>
        <ul className="mt-8 grid w-full grid-cols-3">
          {APPS.map(({ id, label, colour, icon }) => {
            const email = id === "email";
            return (
              <li key={id}>
                <a
                  href={email ? `mailto:${links.email}` : links[id]}
                  // Email opens the visitor's mail app, so it needs no new tab.
                  {...(email ? {} : { target: "_blank", rel: "noopener" })}
                  aria-label={email ? `Mail: ${links.email}` : `${label} (opens in a new tab)`}
                  title={email ? links.email : label}
                  className="group flex flex-col items-center gap-1.5 text-xs text-paper no-underline hover:text-paper"
                >
                  <span
                    className="flex size-14 items-center justify-center rounded-[14px] shadow-md transition-transform group-hover:scale-110 motion-reduce:transition-none"
                    style={{ background: colour }}
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="size-8 fill-white">
                      <path d={icon} />
                    </svg>
                  </span>
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto">
          <LeaveButton label="Back to the desk" onClick={onClose} />
        </div>
      </div>
    </OnScreen>
  );
}
