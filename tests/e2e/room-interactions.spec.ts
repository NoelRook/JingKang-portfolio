import { expect, test, type Page } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { ROOM } from "../../components/room/dimensions";
import {
  arrangeShelf,
  cameraPosition,
  DISPLAYS,
  FOV,
  MIN_DISTANCE,
  PAPER,
  PC,
  PHONE,
  SHELF,
  TARGET,
  TV,
  type Display,
  type Point,
  viewOf,
} from "../../components/room/layout";
import { getProfile, getProjects } from "../../lib/content";

const profile = getProfile();
const projects = getProjects();
const { items, size } = arrangeShelf(projects.length);

const MONITOR: Point = [PC.x - 0.28, PC.y, PC.z];
const HEADREST: Point = [0.91, 1.23, -0.37];
const SHEET: Point = [PAPER.x, PAPER.y + 0.02, PAPER.z];
const HANDSET: Point = [PHONE.x, PHONE.y + 0.02, PHONE.z];
const SCREEN: Point = [TV.x + 0.03, TV.y, TV.z];
const FIRST_PROJECT: Point = [
  ROOM.width / 2 - SHELF.depth / 2 - 0.09,
  items[0].y + size.height / 2,
  SHELF.centreZ + items[0].z,
];

/** Turns, in radians, that bring a wall into full view from the starting angle. */
const FACE_TV = 1.5;
const FACE_SHELF = -1.2;

// Without the glide and the drift after a drag, the camera's place is exact.
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

/** Where a point in the room appears on screen. */
function onScreen(page: Page, point: Point, turn = 0, distance?: number) {
  const { width, height } = page.viewportSize()!;
  const target = new Vector3(...TARGET);
  const camera = new PerspectiveCamera(FOV, width / height);
  camera.position.copy(cameraPosition(width, height, turn));
  if (distance) camera.position.sub(target).setLength(distance).add(target);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  const { x, y } = new Vector3(...point).project(camera);
  return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
}

async function openRoom(page: Page) {
  await page.goto("/");
  const canvas = page.locator("canvas");
  for (const name of ["tv", "monitors", "paper", "phone", "chair", ...projects.map((p) => `project-${p.slug}`)]) {
    await expect(canvas).toHaveAttribute(`data-placed-${name}`, /./);
  }
}

/** Drags sideways by the amount that turns the camera this far. */
async function turnBy(page: Page, turn: number) {
  const { width, height } = page.viewportSize()!;
  const distance = (turn * height) / (2 * Math.PI);
  const x = width / 2 + distance / 2;
  await page.mouse.move(x, height - 20);
  await page.mouse.down();
  await page.mouse.move(x - distance, height - 20, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}

const label = (page: Page) => page.getByTestId("object-name");

async function hover(page: Page, point: Point, turn = 0, distance?: number) {
  const { x, y } = onScreen(page, point, turn, distance);
  await page.mouse.move(x - 2, y);
  await page.mouse.move(x, y);
}

async function click(page: Page, point: Point, turn = 0) {
  await hover(page, point, turn);
  await expect(label(page)).toBeVisible();
  const { x, y } = onScreen(page, point, turn);
  await page.mouse.click(x, y);
}

test("names appear only while pointing at an object", async ({ page }) => {
  await openRoom(page);
  await expect(label(page)).toHaveCount(0);

  for (const [point, name] of [[MONITOR, "About me"], [SHEET, "Resume"], [HANDSET, "Contact"]] as const) {
    await hover(page, point);
    await expect(label(page)).toHaveText(name);
  }

  await page.mouse.move(5, 5);
  await expect(label(page)).toHaveCount(0);
});

test("the PC opens a desktop with About and shortcuts, then returns to the room", async ({ page }) => {
  await openRoom(page);
  await click(page, MONITOR);

  const desktop = page.getByRole("dialog", { name: "Computer" });
  await expect(desktop.getByRole("heading", { name: "About me" })).toBeVisible();

  await desktop.getByRole("button", { name: "Projects" }).click();
  for (const project of projects) {
    await expect(desktop.getByRole("link", { name: project.title })).toHaveAttribute("href", `/projects/${project.slug}`);
  }
  await desktop.getByRole("button", { name: "Skills and experience" }).click();
  await expect(desktop.getByRole("heading", { name: "Experience", exact: true })).toBeVisible();
  await desktop.getByRole("button", { name: "Contact" }).click();
  await expect(desktop.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", profile.linkedin);
  await expect(desktop.getByRole("link", { name: /Resume/ })).toHaveAttribute("href", profile.resume);

  await desktop.getByRole("button", { name: "Back to the room" }).click();
  await expect(desktop).toHaveCount(0);

  // The camera is back where it was and the room works again.
  await expect(async () => {
    await hover(page, HANDSET);
    await expect(label(page)).toHaveText("Contact", { timeout: 500 });
  }).toPass();
});

/** The content must sit exactly on the glass, as seen from where the camera stopped. */
async function expectOnGlass(page: Page, name: string, screen: "pc" | "tv") {
  const { width, height } = page.viewportSize()!;
  const display: Display = DISPLAYS[screen];
  const view = viewOf(screen, width, height);
  const camera = new PerspectiveCamera(FOV, width / height, 0.1);
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();

  const [cx, cy, cz] = display.centre;
  const half = display.width / 2;
  // The left edge, as seen from the front, and the top.
  const corner = new Vector3(cx - half * display.facing[2], cy + display.height / 2, cz + half * display.facing[0]);
  corner.project(camera);

  const box = (await page.getByRole("dialog", { name }).boundingBox())!;
  expect(box.x).toBeCloseTo(Math.max(0, ((corner.x + 1) / 2) * width), 0);
  expect(box.y).toBeCloseTo(((1 - corner.y) / 2) * height, 0);
}

test("clicking the chair brings you to the monitor, with the content on its glass", async ({ page }) => {
  await openRoom(page);
  await hover(page, HEADREST);
  await expect(label(page)).toHaveText("Sit at the desk");
  await click(page, HEADREST);
  await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
  await expectOnGlass(page, "Computer", "pc");

  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(async () => expectOnGlass(page, "Computer", "pc")).toPass();

  // Clicking beside the monitor leaves.
  await page.mouse.click(20, 680);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the TV shows the same skills and experience as the text version", async ({ page }) => {
  await page.goto("/text");
  const expected = await page.getByRole("region", { name: "Skills and experience" }).locator(".markdown").innerText();

  await openRoom(page);
  await turnBy(page, FACE_TV);
  await click(page, SCREEN, FACE_TV);

  const panel = page.getByRole("dialog", { name: "Skills and experience" });
  expect(await panel.locator(".markdown").innerText()).toBe(expected);
  await expectOnGlass(page, "Skills and experience", "tv");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("the phone shows the contact links", async ({ page }) => {
  await openRoom(page);
  await click(page, HANDSET);

  const panel = page.getByRole("dialog", { name: "Contact" });
  for (const href of [`mailto:${profile.email}`, profile.linkedin, profile.github]) {
    await expect(panel.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toHaveCount(0);
});

test("the paper opens the resume in a new tab", async ({ page, context }) => {
  await openRoom(page);
  const request = context.waitForEvent("request", (r) => r.url().endsWith(profile.resume));
  await click(page, SHEET);
  await request;
  await expect(page).toHaveURL(/\/$/);
});

test("a shelf item opens its case study", async ({ page }) => {
  await openRoom(page);
  await turnBy(page, FACE_SHELF);
  await hover(page, FIRST_PROJECT, FACE_SHELF);
  await expect(label(page)).toHaveText(projects[0].title);
  await click(page, FIRST_PROJECT, FACE_SHELF);
  await expect(page).toHaveURL(new RegExp(`/projects/${projects[0].slug}$`));
});

test("objects on a hidden wall cannot be selected", async ({ page }) => {
  await openRoom(page);
  await turnBy(page, FACE_SHELF);
  await expect(page.locator("canvas")).toHaveAttribute("data-wall-tv", "hidden");
  await hover(page, SCREEN, FACE_SHELF);
  await page.waitForTimeout(300);
  await expect(label(page)).toHaveCount(0);
});

test("scrolling zooms in, up to a limit", async ({ page }) => {
  await openRoom(page);
  await page.mouse.move(640, 700);
  for (let i = 0; i < 40; i++) await page.mouse.wheel(0, -200);
  await page.waitForTimeout(500);
  await hover(page, MONITOR, 0, MIN_DISTANCE);
  await expect(label(page)).toHaveText("About me");
});

test("without reduced motion the camera still arrives and opens the panel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openRoom(page);
  await click(page, HANDSET);
  await expect(page.getByRole("dialog", { name: "Contact" })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

  async function tap(page: Page, point: Point) {
    const { x, y } = onScreen(page, point);
    await page.touchscreen.tap(x, y);
  }

  test("the first tap names an object and the second opens it", async ({ page, context }) => {
    await openRoom(page);
    const requests: string[] = [];
    context.on("request", (request) => requests.push(request.url()));

    await tap(page, SHEET);
    await expect(label(page)).toHaveText("Resume");
    await page.waitForTimeout(300);
    expect(requests.filter((url) => url.endsWith(profile.resume))).toEqual([]);

    const request = context.waitForEvent("request", (r) => r.url().endsWith(profile.resume));
    await tap(page, SHEET);
    await request;
  });

  test("the desktop fits the screen", async ({ page }) => {
    await openRoom(page);
    await tap(page, MONITOR);
    await expect(label(page)).toHaveText("About me");
    await tap(page, MONITOR);
    const desktop = page.getByRole("dialog", { name: "Computer" });
    await expect(desktop.getByRole("heading", { name: "About me" })).toBeInViewport();
    await expect(desktop.getByRole("button", { name: "Back to the room" })).toBeInViewport({ ratio: 1 });
  });
});
