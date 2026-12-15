import type { Page } from "@playwright/test";

/** The session storage entry that records a visitor has had the arrival sequence. Matches components/room/arrival.ts. */
export const WELCOMED = "room-welcomed";

/**
 * Marks the session as already welcomed, so the room opens on the whole room and stays
 * there. Every room test uses this, except those that test the arrival sequence itself.
 */
export async function skipArrival(page: Page) {
  await page.addInitScript((key) => {
    try {
      sessionStorage.setItem(key, "yes");
    } catch {
      // Storage switched off: the room then plays the sequence, which those tests would notice.
    }
  }, WELCOMED);
}
