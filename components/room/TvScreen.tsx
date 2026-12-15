"use client";

import type { ReactNode } from "react";
import { DISPLAYS } from "./layout";
import { LeaveButton, OnScreen } from "./OnScreen";

export const TV_CLASS = "bg-[#26303d] text-paper [&_.markdown_a]:text-[#ffc578] [&_code]:text-ink [&_pre]:text-ink";

/** What the TV shows: skills and experience, light on dark. */
export function TvScreen({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <OnScreen display={DISPLAYS.tv} title="Skills and experience" className={TV_CLASS} onClose={onClose}>
      <TvContent onClose={onClose}>{children}</TvContent>
    </OnScreen>
  );
}

/** The TV's content, also rendered once at load to make its picture. */
export function TvContent({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-4 bg-[#1a222c] px-6 py-3">
        <h2 className="text-xl font-bold">Skills and experience</h2>
        <LeaveButton label="Back to the room" onClick={onClose} />
      </header>
      {/* Focusable so that the arrow keys can scroll it. */}
      <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto px-6 py-4 text-lg">
        {children}
      </div>
    </div>
  );
}
