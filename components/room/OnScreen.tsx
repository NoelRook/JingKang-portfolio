"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { contentScale, displayArea, type Display } from "./layout";

function useEscape(onEscape: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEscape]);
}

/** Shown at the desk and the shelf, where the objects themselves can be selected. */
export function StandUp({ onClose }: { onClose: () => void }) {
  useEscape(onClose);
  return (
    <div className="absolute inset-x-0 bottom-5 flex justify-center">
      <LeaveButton label="Back to the room" onClick={onClose} />
    </div>
  );
}

/**
 * Page content laid exactly over the glass of a monitor or TV in the room, once
 * the camera is in front of it. Escape or a click beside the screen leaves.
 */
export function OnScreen({
  display,
  title,
  className,
  corner = 0,
  onClose,
  children,
}: {
  display: Display;
  title: string;
  /** Corner rounding as a share of the width. */
  corner?: number;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const measured = size !== null;

  useLayoutEffect(() => {
    const element = layer.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (measured) content.current?.focus();
  }, [measured]);

  useEscape(onClose);


  const area = size && displayArea(display, size.width, size.height);
  const scale = size && contentScale(display, size.width, size.height);

  return (
    <div
      ref={layer}
      className="absolute inset-0 cursor-default"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {area && scale && (
        <div
          ref={content}
          role="dialog"
          aria-label={title}
          tabIndex={-1}
          style={{ ...area, borderRadius: area.width * corner }}
          className={`absolute overflow-hidden focus:outline-none ${className}`}
        >
          {/* Laid out at the display's reference size, then scaled as one piece so it lands on the screen's picture. */}
          <div
            className="@container origin-top-left"
            style={{ width: area.width / scale, height: area.height / scale, transform: `scale(${scale})` }}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

export function LeaveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 cursor-pointer rounded-full border border-line bg-paper px-4 py-1 text-sm text-ink hover:bg-cream"
    >
      {label}
    </button>
  );
}
