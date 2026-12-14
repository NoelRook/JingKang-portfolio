"use client";

import { toggleMuted, useMuted } from "./sound";

export function MuteButton() {
  const muted = useMuted();

  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
      title={muted ? "Turn sound on" : "Mute sound"}
      className="fixed top-4 left-4 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-paper text-wood hover:bg-cream"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        {muted ? <path d="M17 9.5l5 5m0-5l-5 5" /> : <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />}
      </svg>
    </button>
  );
}
