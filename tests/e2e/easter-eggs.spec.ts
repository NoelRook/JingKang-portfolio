import { expect, test, type Page } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { EGGS } from "../../components/room/eggs";
import { cameraPosition, FOV, TARGET } from "../../components/room/layout";
import { EGG_IDS, getEggs, type EggId } from "../../lib/content";
import { skipArrival } from "./arrival";

const texts = getEggs();

/** Turns, in radians, from which each item can be seen. */
const TURNS: Record<EggId, number> = { watch: 0, shoes: 3.5, helmet: 1.5, cat: 0.8 };

// Counts the notes played, since a test cannot listen.
test.beforeEach(async ({ page }) => {
  await skipArrival(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createOscillator;
    (window as unknown as { notes: number }).notes = 0;
    AudioContext.prototype.createOscillator = function (this: AudioContext) {
      (window as unknown as { notes: number }).notes++;
      return original.call(this);
    };
  });
});

const notes = (page: Page) => page.evaluate(() => (window as unknown as { notes: number }).notes);
const popup = (page: Page) => page.getByTestId("egg-popup");

async function openRoom(page: Page) {
  await page.goto("/");
  for (const name of [...EGG_IDS.map((id) => `egg-${id}`), "monitors", "chair"]) {
    await expect(page.locator("canvas")).toHaveAttribute(`data-placed-${name}`, /./);
  }
}

async function turnBy(page: Page, turn: number) {
  const { width, height } = page.viewportSize()!;
  // In steps, because a long drag would leave a narrow window.
  for (let left = turn; Math.abs(left) > 0.001; ) {
    const part = Math.max(-1, Math.min(1, left));
    const distance = (part * height) / (2 * Math.PI);
    const x = width / 2 + distance / 2;
    await page.mouse.move(x, height - 20);
    await page.mouse.down();
    await page.mouse.move(x - distance, height - 20, { steps: 6 });
    await page.mouse.up();
    left -= part;
  }
  await page.waitForTimeout(300);
}

function eggOnScreen(page: Page, id: EggId) {
  const { width, height } = page.viewportSize()!;
  const camera = new PerspectiveCamera(FOV, width / height);
  camera.position.copy(cameraPosition(width, height, TURNS[id]));
  camera.lookAt(...TARGET);
  camera.updateMatrixWorld();
  const { position, turn = 0, size = 1, hit } = EGGS[id];
  const point = new Vector3(...hit.centre)
    .multiplyScalar(size)
    .applyAxisAngle(new Vector3(0, 1, 0), turn)
    .add(new Vector3(...position))
    .project(camera);
  return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
}

for (const id of EGG_IDS) {
  test(`finding the ${id} moves it, chimes and shows its note, every time`, async ({ page }) => {
    await openRoom(page);
    await turnBy(page, TURNS[id]);
    const { x, y } = eggOnScreen(page, id);

    // Nothing gives it away.
    await page.mouse.move(x - 2, y);
    await page.mouse.move(x, y);
    await page.waitForTimeout(300);
    await expect(page.getByTestId("object-name")).toHaveCount(0);
    expect(await notes(page)).toBe(0);

    for (let time = 1; time <= 2; time++) {
      await page.mouse.click(x, y);
      await expect(popup(page)).toContainText(texts[id].title);
      await expect(popup(page)).toContainText(texts[id].line);
      await expect.poll(() => notes(page)).toBe(time * 12);
      await expect(page.locator("canvas")).toHaveAttribute(`data-egg-${id}`, String(time), { timeout: 20_000 });
    }
  });
}

test("the note can be closed sooner", async ({ page }) => {
  await openRoom(page);
  const { x, y } = eggOnScreen(page, "watch");
  await page.mouse.click(x, y);
  await page.getByRole("button", { name: "Close note" }).click();
  await expect(popup(page)).toHaveCount(0, { timeout: 2000 });
});

test("the note leaves by itself and the room keeps working meanwhile", async ({ page }) => {
  await openRoom(page);
  const { x, y } = eggOnScreen(page, "watch");
  await page.mouse.click(x, y);
  await expect(popup(page)).toBeVisible();
  await turnBy(page, 2.9);
  await expect(page.locator("canvas")).toHaveAttribute("data-wall-window", "hidden");
  await expect(popup(page)).toHaveCount(0, { timeout: 12_000 });
});

test("opening something clicks, and muting lasts after a reload", async ({ page }) => {
  await openRoom(page);
  expect(await notes(page)).toBe(0);
  const sit = async () => {
    // The seat of the chair.
    const camera = new PerspectiveCamera(FOV, 1280 / 720);
    camera.position.copy(cameraPosition(1280, 720));
    camera.lookAt(...TARGET);
    camera.updateMatrixWorld();
    const seat = new Vector3(0.74, 0.5, -0.68).project(camera);
    await page.mouse.click(((seat.x + 1) / 2) * 1280, ((1 - seat.y) / 2) * 720);
    await expect(page.getByRole("button", { name: "Back to the room" })).toBeVisible();
  };
  await sit();
  expect(await notes(page)).toBe(2);
  await page.keyboard.press("Escape");

  // By keyboard alone.
  const mute = page.getByRole("button", { name: "Mute sound" });
  await mute.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Turn sound on" })).toBeFocused();

  await openRoom(page);
  await expect(page.getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await sit();
  expect(await notes(page)).toBe(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

  test("a single tap is enough, and the note fits the screen", async ({ page }) => {
    await openRoom(page);
    const { x, y } = eggOnScreen(page, "watch");
    await page.touchscreen.tap(x, y);
    await expect(popup(page)).toContainText(texts.watch.title);
    await expect(popup(page)).toBeInViewport({ ratio: 1 });
    expect(await notes(page)).toBe(12);
  });
});