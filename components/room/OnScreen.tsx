"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { displayArea, type Display } from "./layout";

/**
 * Page content laid exactly over the glass of a monitor or TV in the room, once
 * the camera is in front of it. Escape or a click beside the screen leaves.
 */
export function OnScreen({
  display,
  title,
  className,
  onClose,
  children,
}: {
  display: Display;
  title: string;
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const area = size && displayArea(display, size.width, size.height);

  return (
    <div
      ref={layer}
      className="absolute inset-0 cursor-default"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {area && (
        <div
          ref={content}
          role="dialog"
          aria-label={title}
          tabIndex={-1}
          style={area}
          className={`absolute overflow-hidden focus:outline-none ${className}`}
        >
          {/* Larger text on large displays, where the screen is bigger too. */}
          <div className="@container h-full" style={{ zoom: Math.max(1, area.height / 620) }}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

export function LeaveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 cursor-pointer rounded-full border border-line bg-paper px-4 py-1 text-sm text-ink hover:bg-cream"
    >
      Back to the room
    </button>
  );
}
