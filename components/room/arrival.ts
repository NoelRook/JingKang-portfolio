"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";

/** The session storage entry that records a visitor has had the arrival sequence. Matches tests/e2e/arrival.ts. */
export const WELCOMED = "room-welcomed";

/** How long the whole room stays in view, once complete, before the view moves in to the desk. */
export const PAUSE_SECONDS = 1.5;

/** The objects that must have arrived before the pause starts, so the room is never left half-built. */
export const MAIN_OBJECTS = ["desk", "monitors", "keyboard", "paper", "phone", "chair", "tv"] as const;

/**
 * Where the sequence is: waiting for the room, moving in, arrived at the desk, or not
 * happening because the visitor was welcomed already this session or acted first.
 */
export type Arrival = "waiting" | "moving" | "arrived" | "skipped" | "cancelled";

/** Lets each object report when it has dropped into place. */
export const PlacedContext = createContext<((name: string) => void) | null>(null);

// Where storage is switched off, the sequence is remembered until the page closes.
let welcomedThisPage = false;

function wasWelcomed() {
  if (welcomedThisPage) return true;
  try {
    return sessionStorage.getItem(WELCOMED) === "yes";
  } catch {
    return false;
  }
}

function markWelcomed() {
  welcomedThisPage = true;
  try {
    sessionStorage.setItem(WELCOMED, "yes");
  } catch {}
}

/**
 * Once per browsing session, shows the whole room and then calls `moveIn`, unless the
 * visitor drags, clicks, taps, scrolls or presses a key first.
 */
export function useArrival(moveIn: () => void) {
  const [arrival, setArrival] = useState<Arrival>(() => (wasWelcomed() ? "skipped" : "waiting"));
  const [complete, setComplete] = useState(false);
  const placed = useRef(new Set<string>());
  const latestMoveIn = useRef(moveIn);
  useEffect(() => {
    latestMoveIn.current = moveIn;
  }, [moveIn]);

  const waiting = arrival === "waiting";

  const onPlaced = useCallback((name: string) => {
    placed.current.add(name);
    if (MAIN_OBJECTS.every((object) => placed.current.has(object))) setComplete(true);
  }, []);

  // A visitor who has started exploring is not pulled away.
  useEffect(() => {
    if (!waiting) return;
    const cancel = () => {
      markWelcomed();
      setArrival("cancelled");
    };
    const events = ["pointerdown", "wheel", "keydown"] as const;
    for (const event of events) window.addEventListener(event, cancel, { capture: true, passive: true });
    return () => {
      for (const event of events) window.removeEventListener(event, cancel, { capture: true });
    };
  }, [waiting]);

  useEffect(() => {
    if (!waiting || !complete) return;
    const timer = setTimeout(() => {
      markWelcomed();
      setArrival("moving");
      latestMoveIn.current();
    }, PAUSE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [waiting, complete]);

  /** Call when the camera reaches the desk. */
  const arrived = useCallback(() => setArrival((current) => (current === "moving" ? "arrived" : current)), []);

  return { arrival, onPlaced, arrived };
}
