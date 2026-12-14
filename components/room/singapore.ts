"use client";

import { useSyncExternalStore } from "react";

/** Sunrise and sunset in Singapore stay within about 20 minutes of these all year. */
const SUNRISE = 7;
const SUNSET = 19;

/** Singapore is always 8 hours ahead of UTC, whatever the visitor's own time zone. */
export function isDaytimeInSingapore(now = new Date()) {
  const hour = (now.getUTCHours() + 8) % 24;
  return hour >= SUNRISE && hour < SUNSET;
}

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

/** Follows the time while the page is open. */
export function useSingaporeDaytime() {
  return useSyncExternalStore(
    subscribe,
    () => isDaytimeInSingapore(),
    () => true,
  );
}
