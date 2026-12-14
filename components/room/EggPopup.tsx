"use client";

import { useEffect } from "react";
import type { EggText } from "@/lib/content";

export interface Found {
  text: EggText;
  /** Goes up each time, so that finding the same item again counts. */
  count: number;
}

const SECONDS = 7;

/** A short note that leaves by itself and never gets in the way of the room. */
export function EggPopup({ found, onChange }: { found: Found | null; onChange: (found: null) => void }) {
  useEffect(() => {
    if (!found) return;
    const timer = setTimeout(() => onChange(null), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [found, onChange]);

  return (
    // Always present, because screen readers only announce changes inside an existing area.
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-18 z-10 flex justify-center px-4">
      {found && (
        <div
          key={found.count}
          data-testid="egg-popup"
          className="egg-popup pointer-events-auto flex max-w-md cursor-default items-start gap-4 rounded-2xl border border-line bg-paper py-3 pr-3 pl-5 shadow-xl"
        >
          <div>
            <p className="text-xs font-bold tracking-wide text-wood uppercase">You found something</p>
            <p className="font-display text-lg font-bold">{found.text.title}</p>
            <p className="text-sm">{found.text.line}</p>
          </div>
          <button
            type="button"
            aria-label="Close note"
            onClick={() => onChange(null)}
            className="cursor-pointer rounded px-2 hover:bg-line"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
