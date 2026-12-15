import { expect, test, type Page } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { MAIN_OBJECTS, PAUSE_SECONDS } from "../../components/room/arrival";
import { DISPLAYS, FOV, PAPER, PC, viewOf, type Point } from "../../components/room/layout";
import { getProjects } from "../../lib/content";

// No skipArrival here: these tests are about the sequence itself.

const MONITOR: Point = [PC.x - 0.28, PC.y, PC.z];
const SHEET: Point = [PAPER.x, PAPER.y + 0.02, PAPER.z];
const HANDSET: Point = DISPLAYS.phone.centre;

const room = (page: Page) => page.getByTestId("cozy-room");
const backToRoom = (page: Page) => page.getByRole("button", { name: "Back to the room" });

/** Waits until every object the sequence waits for has dropped in. */
async function roomComplete(page: Page) {
  for (const name of MAIN_OBJECTS) {
    await expect(page.locator("canvas")).toHaveAttribute(`data-placed-${name}`, /./, { timeout: 60_000 });
  }
}

/** Where a point appears from the chair. */
function fromChair(page: Page, point: Point) {
  const { width, height } = page.viewportSize()!;
  const view = viewOf("desk", width, height);
  const camera = new PerspectiveCamera(FOV, width / height, 0.1);
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  const { x, y } = new Vector3(...point).project(camera);
  return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
}

/** Waits for longer than the pause and the glide together, so a move would have happened. */
const pastThePause = (page: Page) => page.waitForTimeout((PAUSE_SECONDS + 2) * 1000);

test("a first visit shows the whole room, then moves in to the desk", async ({ page }) => {
  await page.goto("/");
  await expect(room(page)).toHaveAttribute("data-arrival", "waiting");
  // Whose room it is shows while the room is in view, before the move.
  await expect(page.getByTestId("nameplate")).toBeVisible();
  await roomComplete(page);
  // Still the whole room for a moment once it is complete.
  await expect(backToRoom(page)).toHaveCount(0);

  await expect(room(page)).toHaveAttribute("data-arrival", "arrived", { timeout: 10_000 });
  await expect(backToRoom(page)).toBeVisible();
  // The desk view is left clear.
  await expect(page.getByTestId("nameplate")).toHaveCount(0);

  // The things a visitor is likely to want are all there to select.
  for (const [point, name] of [[MONITOR, "About me"], [SHEET, "Resume"], [HANDSET, "Contact"]] as const) {
    const { x, y } = fromChair(page, point);
    await page.mouse.move(x - 2, y);
    await page.mouse.move(x, y);
    await expect(page.getByTestId("object-name")).toHaveText(name);
  }

  await backToRoom(page).click();
  await expect(backToRoom(page)).toHaveCount(0);
  await expect(page.getByTestId("nameplate")).toBeVisible();
  // And it does not move in again.
  await pastThePause(page);
  await expect(backToRoom(page)).toHaveCount(0);
});

for (const [action, act] of [
  ["drag", async (page: Page) => {
    await page.mouse.move(640, 650);
    await page.mouse.down();
    await page.mouse.move(500, 650, { steps: 5 });
    await page.mouse.up();
  }],
  ["click", (page: Page) => page.mouse.click(20, 400)],
  ["key press", (page: Page) => page.keyboard.press("a")],
] as const) {
  test(`a ${action} before the move keeps the visitor in control`, async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas")).toBeVisible();
    await act(page);
    await expect(room(page)).toHaveAttribute("data-arrival", "cancelled");
    await roomComplete(page);
    await pastThePause(page);
    await expect(backToRoom(page)).toHaveCount(0);
  });
}

test("coming back in the same session does not move in again", async ({ page }) => {
  await page.goto("/");
  await expect(room(page)).toHaveAttribute("data-arrival", "arrived", { timeout: 60_000 });

  await page.goto(`/projects/${getProjects()[0].slug}`);
  await page.goto("/");
  await expect(room(page)).toHaveAttribute("data-arrival", "skipped");
  await roomComplete(page);
  await pastThePause(page);
  await expect(backToRoom(page)).toHaveCount(0);
});

test("with reduced motion the view changes to the desk without a glide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(room(page)).toHaveAttribute("data-arrival", "waiting");
  // Count frames between the move starting and the camera arriving.
  await page.evaluate(() => {
    const record = window as unknown as { frames: number; moved?: number; arrived?: number };
    record.frames = 0;
    const tick = () => {
      record.frames++;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const target = document.querySelector('[data-testid="cozy-room"]')!;
    new MutationObserver(() => {
      const state = target.getAttribute("data-arrival");
      if (state === "moving") record.moved ??= record.frames;
      if (state === "arrived") record.arrived ??= record.frames;
    }).observe(target, { attributes: true, attributeFilter: ["data-arrival"] });
  });

  await expect(room(page)).toHaveAttribute("data-arrival", "arrived", { timeout: 60_000 });
  await expect(backToRoom(page)).toBeVisible();
  const { moved, arrived } = await page.evaluate(() => {
    const record = window as unknown as { moved: number; arrived: number };
    return { moved: record.moved, arrived: record.arrived };
  });
  expect(typeof moved).toBe("number");
  expect(arrived - moved).toBeLessThanOrEqual(3);
});
