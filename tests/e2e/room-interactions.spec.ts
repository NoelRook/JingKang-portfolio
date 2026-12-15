import { expect, test, type Page } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { DESK_TOP, ROOM } from "../../components/room/dimensions";
import {
  arrangeShelf,
  cameraPosition,
  contentScale,
  DESK_Z,
  displayArea,
  DISPLAYS,
  FOV,
  MIN_DISTANCE,
  PAPER,
  PC,
  PHONE,
  projectPoint,
  shelfSignCentre,
  SHELF,
  TARGET,
  TV,
  type Display,
  type Point,
  type Screen,
  viewOf,
} from "../../components/room/layout";
import { getProfile, getProjects } from "../../lib/content";
import { skipArrival } from "./arrival";

const profile = getProfile();
const projects = getProjects();
const { items, size } = arrangeShelf(projects.length);

const MONITOR: Point = [PC.x - 0.28, PC.y, PC.z];
const HEADREST: Point = [0.91, 1.23, -0.37];
const SHEET: Point = [PAPER.x, PAPER.y + 0.02, PAPER.z];
const HANDSET: Point = DISPLAYS.phone.centre;
const KEYBOARD: Point = [PC.x - 0.1, DESK_TOP + 0.03, DESK_Z + 0.14];
const MOUSE: Point = [PC.x + 0.3, DESK_TOP + 0.035, DESK_Z + 0.15];
const TOWER: Point = [1.0, DESK_TOP + 0.46, DESK_Z];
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
test.beforeEach(async ({ page }) => {
  await skipArrival(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
});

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

const nameplate = (page: Page) => page.getByTestId("nameplate");

test("the nameplate shows over the whole room only", async ({ page }) => {
  await openRoom(page);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveCount(1);
  await expect(heading).toHaveText(profile.name);
  await expect(nameplate(page)).toBeVisible();
  await expect(nameplate(page)).toContainText(profile.room);
  await expect(nameplate(page)).toContainText("Drag to look around. Select an object to open it.");

  await sit(page);
  await expect(nameplate(page)).toHaveCount(0);
  // Still there for screen readers, and still the only one.
  await expect(heading).toHaveCount(1);
  await expect(heading).toHaveText(profile.name);

  await page.mouse.click(fromChair(page, MONITOR).x, fromChair(page, MONITOR).y);
  await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
  await expect(nameplate(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(backToRoom(page)).toBeVisible();
  await expect(nameplate(page)).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(backToRoom(page)).toHaveCount(0);
  await expect(nameplate(page)).toBeVisible();
  await page.waitForTimeout(300);

  await turnBy(page, FACE_TV);
  await click(page, SCREEN, FACE_TV);
  await expect(page.getByRole("dialog", { name: "Skills and experience" })).toBeVisible();
  await expect(nameplate(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(nameplate(page)).toBeVisible();
});

test("the PROJECTS letters hanging in the shelf name it and open it", async ({ page }) => {
  await openRoom(page);
  await expect(page.locator("canvas")).toHaveAttribute("data-placed-shelf-sign", /./);
  await turnBy(page, FACE_SHELF);
  const letters = shelfSignCentre(projects.length);
  await hover(page, letters, FACE_SHELF);
  await expect(label(page)).toHaveText("My projects");
  await click(page, letters, FACE_SHELF);
  await expect(backToRoom(page)).toBeVisible();
});

test("the shelf hides the nameplate", async ({ page }) => {
  await openRoom(page);
  await turnBy(page, FACE_SHELF);
  const board: Point = [ROOM.width / 2 - SHELF.depth, SHELF.height - 0.02, SHELF.centreZ - 0.3];
  await click(page, board, FACE_SHELF);
  await expect(backToRoom(page)).toBeVisible();
  await expect(nameplate(page)).toHaveCount(0);
});

test("dragging across the nameplate turns the room", async ({ page }) => {
  await openRoom(page);
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-wall-door", "hidden");
  const box = (await nameplate(page).getByRole("heading").boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 300, start.y, { steps: 8 });
  await page.mouse.up();
  await expect(canvas).not.toHaveAttribute("data-wall-door", "hidden");
});

/** Whether a point on screen falls inside a box. */
const inside = (point: { x: number; y: number }, box: { x: number; y: number; width: number; height: number }) =>
  point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y && point.y <= box.y + box.height;

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`the nameplate covers no main object at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    const box = (await nameplate(page).boundingBox())!;
    const shelf = projects.map((_, index) => projectPoint(index, projects.length));
    for (const point of [MONITOR, SHEET, HANDSET, KEYBOARD, MOUSE, TOWER, HEADREST, SCREEN, ...shelf]) {
      expect(inside(onScreen(page, point), box), `room view, ${point}`).toBe(false);
    }
  });
}

test("the PC opens a desktop with About and shortcuts, then returns to the room", async ({ page }) => {
  await openRoom(page);
  await click(page, MONITOR);

  const desktop = page.getByRole("dialog", { name: "Computer" });
  await expect(desktop.getByRole("heading", { name: "About me" })).toBeVisible();

  // The landing page: who the owner is, and what the room is for.
  await expect(desktop.getByRole("img", { name: profile.name })).toBeVisible();
  for (const text of [profile.name, profile.tagline, profile.room]) {
    await expect(desktop.getByText(text, { exact: true })).toBeVisible();
  }

  // Contact and the resume belong to the phone and the paper, and icons are drawn, not emoji.
  const icons = desktop.getByRole("list", { name: "Desktop icons" }).getByRole("button");
  await expect(icons).toHaveText(["About me", "Projects", "Skills and experience"]);
  await expect(desktop.locator(`a[href="${profile.resume}"], a[href^="mailto:"]`)).toHaveCount(0);
  expect(await desktop.innerText()).not.toMatch(/\p{Extended_Pictographic}/u);
  await expect(icons.locator("svg")).toHaveCount(3);

  await desktop.getByRole("button", { name: "Projects" }).click();
  for (const project of projects) {
    await expect(desktop.getByRole("link", { name: project.title })).toHaveAttribute("href", `/projects/${project.slug}`);
  }
  await desktop.getByRole("button", { name: "Skills and experience" }).click();
  await expect(desktop.getByRole("heading", { name: "Experience", exact: true })).toBeVisible();

  await desktop.getByRole("button", { name: "Back to the room" }).click();
  await expect(desktop).toHaveCount(0);

  // The camera is back where it was and the room works again.
  await expect(async () => {
    await hover(page, HANDSET);
    await expect(label(page)).toHaveText("Contact", { timeout: 500 });
  }).toPass();
});

/** The content must sit exactly on the glass, as seen from where the camera stopped. */
async function expectOnGlass(page: Page, name: string, screen: keyof typeof DISPLAYS) {
  const { width, height } = page.viewportSize()!;
  const display: Display = DISPLAYS[screen];
  const view = viewOf(screen, width, height);
  const camera = new PerspectiveCamera(FOV, width / height, 0.1);
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();

  const facing = new Vector3(...display.facing);
  const right = new Vector3(0, 1, 0).cross(facing).normalize();
  const up = facing.clone().cross(right);
  const corner = new Vector3(...display.centre)
    .addScaledVector(right, -display.width / 2)
    .addScaledVector(up, display.height / 2);
  corner.project(camera);

  const box = (await page.getByRole("dialog", { name }).boundingBox())!;
  expect(box.x).toBeCloseTo(Math.max(0, ((corner.x + 1) / 2) * width), 0);
  expect(box.y).toBeCloseTo(((1 - corner.y) / 2) * height, 0);
}

test("the monitor's content sits on its glass, also after resizing", async ({ page }) => {
  await openRoom(page);
  await click(page, MONITOR);
  await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
  await expectOnGlass(page, "Computer", "pc");

  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(async () => expectOnGlass(page, "Computer", "pc")).toPass();

  // Clicking beside the monitor leaves.
  await page.mouse.click(20, 680);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

/** Where a point appears on screen from one of the places the camera stops. */
function fromScreen(page: Page, screen: Screen, point: Point) {
  const { width, height } = page.viewportSize()!;
  const view = viewOf(screen, width, height, projects.length);
  const camera = new PerspectiveCamera(FOV, width / height, 0.1);
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  const { x, y } = new Vector3(...point).project(camera);
  return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
}

/** Where a point appears while sitting at the desk. */
const fromChair = (page: Page, point: Point) => fromScreen(page, "desk", point);

/** The outermost points that must be in view from the chair. */
const DESK_EXTENT: Point[] = [
  [PAPER.x - 0.13, PAPER.y, PAPER.z + 0.17],
  [PHONE.x + 0.07, PHONE.y, PHONE.z + 0.1],
  [PC.x - DISPLAYS.pc.width / 2, PC.y + DISPLAYS.pc.height / 2, PC.z],
  [PC.x + DISPLAYS.pc.width / 2, PC.y + DISPLAYS.pc.height / 2, PC.z],
];

test("the chair shows the whole desk, and the monitor can be focused from there", async ({ page }) => {
  await openRoom(page);
  await hover(page, HEADREST);
  await expect(label(page)).toHaveText("Sit at the desk");
  await click(page, HEADREST);

  const standUp = page.getByRole("button", { name: "Back to the room" });
  await expect(standUp).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  for (const [point, name] of [[SHEET, "Resume"], [HANDSET, "Contact"], [MONITOR, "About me"]] as const) {
    const { x, y } = fromChair(page, point);
    await page.mouse.move(x - 2, y);
    await page.mouse.move(x, y);
    await expect(label(page)).toHaveText(name);
  }

  const monitor = fromChair(page, MONITOR);
  await page.mouse.click(monitor.x, monitor.y);
  await page.getByRole("dialog", { name: "Computer" }).getByRole("button", { name: "Back to the desk" }).click();

  // Back in the chair, then back to the room.
  await expect(standUp).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(standUp).toHaveCount(0);
  await expect(async () => {
    await hover(page, HEADREST);
    await expect(label(page)).toHaveText("Sit at the desk", { timeout: 500 });
  }).toPass();
});

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 768, height: 1024 }, { width: 390, height: 780 }]) {
  test(`the resume, phone and monitor all fit from the chair at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const point of DESK_EXTENT) {
      const { x, y } = fromChair(page, point);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(viewport.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(viewport.height);
    }
  });
}
test("keys on the keyboard light up while the visitor holds them", async ({ page }) => {
  await openRoom(page);
  const canvas = page.locator("canvas");

  await page.keyboard.down("g");
  await page.keyboard.down("Shift");
  await expect(canvas).toHaveAttribute("data-lit-keys", "KeyG ShiftLeft");
  await page.keyboard.up("Shift");
  await expect(canvas).toHaveAttribute("data-lit-keys", "KeyG");
  await page.keyboard.up("g");
  await expect(canvas).toHaveAttribute("data-lit-keys", "");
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

/** The text in a dialog, split into rendered lines the same way the picture records them. */
function dialogLines(page: Page, name: string) {
  return page.getByRole("dialog", { name }).evaluate((root) => {
    const out: { text: string; x: number; y: number }[] = [];
    const counted = (range: Range) => [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const text = node.textContent ?? "";
      if (!text.trim()) continue;
      const range = document.createRange();
      let start = 0;
      // Start at the first glyph, as the picture does.
      while (start < text.length && /\s/.test(text[start])) start++;
      while (start < text.length) {
        range.setStart(node, start);
        range.setEnd(node, text.length);
        if (counted(range).length === 0) break;
        let low = start + 1;
        let high = text.length;
        while (low < high) {
          const middle = Math.ceil((low + high) / 2);
          range.setEnd(node, middle);
          if (counted(range).length > 1) high = middle - 1;
          else low = middle;
        }
        range.setEnd(node, low);
        const rect = counted(range)[0];
        const line = text.slice(start, low).trimEnd();
        if (rect && line) out.push({ text: line, x: rect.left, y: rect.top });
        start = low;
        while (start < text.length && /\s/.test(text[start])) start++;
      }
    }
    return out;
  });
}

/** The live content must land exactly on the picture it replaced, line by line. */
async function expectOnPicture(page: Page, name: "monitor" | "tv", dialog: string, screen: "pc" | "tv") {
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute(`data-picture-${name}`, /./);
  const picture: { text: string; x: number; y: number }[] = JSON.parse((await canvas.getAttribute(`data-picture-${name}`))!);
  const { width, height } = page.viewportSize()!;
  const area = displayArea(DISPLAYS[screen], width, height);
  const scale = contentScale(DISPLAYS[screen], width, height);
  const live = await dialogLines(page, dialog);

  expect(live.length).toBeGreaterThan(5);
  expect(live.map((line) => line.text)).toEqual(picture.map((line) => line.text));
  for (const [i, line] of live.entries()) {
    expect(Math.abs(line.x - (area.left + picture[i].x * scale)), `"${line.text}" sideways`).toBeLessThanOrEqual(1);
    expect(Math.abs(line.y - (area.top + picture[i].y * scale)), `"${line.text}" down`).toBeLessThanOrEqual(1);
  }
}

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
  test(`the monitor's text lands on its picture at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    await click(page, MONITOR);
    await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
    await expectOnPicture(page, "monitor", "Computer", "pc");
  });

  test(`the TV's text lands on its picture at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    await turnBy(page, FACE_TV);
    await click(page, SCREEN, FACE_TV);
    await expect(page.getByRole("dialog", { name: "Skills and experience" })).toBeVisible();
    await expectOnPicture(page, "tv", "Skills and experience", "tv");
  });

  test(`the monitor's picture says where leaving goes at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    const canvas = page.locator("canvas");
    await expect(canvas).toHaveAttribute("data-picture-monitor", /Back to the room/);

    await sit(page);
    await expect(canvas).toHaveAttribute("data-picture-monitor", /Back to the desk/);
    const monitor = fromChair(page, MONITOR);
    await page.mouse.click(monitor.x, monitor.y);
    await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
    await expectOnPicture(page, "monitor", "Computer", "pc");
  });
}

/** Sits down by clicking something on the desk. */
async function sit(page: Page, point: Point = HEADREST) {
  await click(page, point);
  await expect(page.getByRole("button", { name: "Back to the room" })).toBeVisible();
}

async function clickFromChair(page: Page, point: Point) {
  const { x, y } = fromChair(page, point);
  await page.mouse.move(x - 2, y);
  await page.mouse.move(x, y);
  await expect(label(page)).toBeVisible();
  await page.mouse.click(x, y);
}

test("anything on the desk except the monitor leads to the chair first", async ({ page, context }) => {
  const opened: string[] = [];
  context.on("request", (request) => opened.push(request.url()));
  await openRoom(page);

  for (const point of [KEYBOARD, MOUSE, TOWER, SHEET, HANDSET]) {
    await sit(page, point);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Back to the room" })).toHaveCount(0);
    await page.waitForTimeout(300);
  }
  expect(opened.filter((url) => url.endsWith(profile.resume))).toEqual([]);

  // Once seated, the keyboard is just a keyboard.
  await sit(page);
  const { x, y } = fromChair(page, KEYBOARD);
  await page.mouse.move(x, y);
  await page.waitForTimeout(300);
  await expect(label(page)).toHaveCount(0);
});

test("the phone shows an app icon for each contact link", async ({ page }) => {
  await openRoom(page);
  await sit(page);
  await clickFromChair(page, HANDSET);

  const screen = page.getByRole("dialog", { name: "Contact" });
  await expect(screen).toBeVisible();
  await expectOnGlass(page, "Contact", "phone");
  for (const [name, href] of [
    ["Mail", `mailto:${profile.email}`],
    ["LinkedIn", profile.linkedin],
    ["GitHub", profile.github],
  ]) {
    const app = screen.getByRole("link", { name });
    await expect(app).toHaveAttribute("href", href);
    await expect(app.locator("svg")).toBeVisible();
  }
  await screen.getByRole("button", { name: "Back to the desk" }).click();
  await expect(screen).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Back to the room" })).toBeVisible();
});
test("the paper opens the resume in a new tab", async ({ page, context }) => {
  await openRoom(page);
  await sit(page);
  const request = context.waitForEvent("request", (r) => r.url().endsWith(profile.resume));
  await clickFromChair(page, SHEET);
  await request;
  await expect(page).toHaveURL(/\/$/);
});
/** Where a project's cover appears once the camera has moved to it. */
function coverOnScreen(index: number, viewport: { width: number; height: number }) {
  const { width, height } = viewport;
  const view = viewOf(`project-${index}`, width, height, projects.length);
  const camera = new PerspectiveCamera(FOV, width / height, 0.1);
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  const [x, y, z] = projectPoint(index, projects.length);
  const corners = [-1, 1].map((side) => {
    const corner = new Vector3(x, y - (side * size.height) / 2, z + (side * size.width) / 2).project(camera);
    return { x: ((corner.x + 1) / 2) * width, y: ((1 - corner.y) / 2) * height };
  });
  return { left: corners[0].x, top: corners[0].y, right: corners[1].x, bottom: corners[1].y };
}

const backToRoom = (page: Page) => page.getByRole("button", { name: "Back to the room" });

test("the shelf shows every project, and each opens without leaving the room", async ({ page }) => {
  await openRoom(page);
  await page.locator("canvas").evaluate((canvas) => canvas.setAttribute("data-same", "yes"));
  await turnBy(page, FACE_SHELF);

  // The shelf itself, then a project on it, both lead to the whole shelf first.
  const board: Point = [ROOM.width / 2 - SHELF.depth, SHELF.height - 0.02, SHELF.centreZ - 0.3];
  for (const [point, name] of [[board, "My projects"], [FIRST_PROJECT, projects[0].title]] as const) {
    await hover(page, point, FACE_SHELF);
    await expect(label(page)).toHaveText(name);
    await click(page, point, FACE_SHELF);
    await expect(backToRoom(page)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    if (name === "My projects") {
      await page.keyboard.press("Escape");
      await expect(backToRoom(page)).toHaveCount(0);
      await page.waitForTimeout(300);
    }
  }

  for (const index of [0, projects.length - 1]) {
    const { title, slug } = projects[index];
    const { x, y } = fromScreen(page, "shelf", projectPoint(index, projects.length));
    await page.mouse.move(x - 2, y);
    await page.mouse.move(x, y);
    await expect(label(page)).toHaveText(title);
    await page.mouse.click(x, y);

    const popup = page.getByRole("dialog", { name: title });
    await expect(popup.getByRole("heading", { level: 2, name: title })).toBeVisible();
    for (const name of ["Problem", "Approach", "Result"]) {
      await expect(popup.getByRole("heading", { level: 3, name })).toBeAttached();
    }
    await expect(popup.getByRole("link", { name: /Open as a page/ })).toHaveAttribute("href", `/projects/${slug}`);
    await popup.getByRole("button", { name: "Close" }).click();
    await expect(popup).toHaveCount(0);
    // Closing returns to the shelf, ready to pick another.
    await expect(backToRoom(page)).toBeVisible();
    await page.waitForTimeout(300);
  }

  await backToRoom(page).click();
  await expect(backToRoom(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("canvas")).toHaveAttribute("data-same", "yes");
});

for (const viewport of [{ width: 1920, height: 1080 }, { width: 768, height: 1024 }, { width: 390, height: 780 }]) {
  test(`every project fits in the shelf view at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    projects.forEach((_, index) => {
      const [x, y, z] = projectPoint(index, projects.length);
      for (const side of [-1, 1]) {
        const corner = fromScreen(page, "shelf", [x, y + (side * size.height) / 2, z + (side * size.width) / 2]);
        expect(corner.x).toBeGreaterThan(0);
        expect(corner.x).toBeLessThan(viewport.width);
        expect(corner.y).toBeGreaterThan(0);
        expect(corner.y).toBeLessThan(viewport.height);
      }
    });
  });
}
test("a project chosen on the monitor opens the same way and returns to the monitor", async ({ page }) => {
  await openRoom(page);
  await click(page, MONITOR);
  const desktop = page.getByRole("dialog", { name: "Computer" });
  await desktop.getByRole("button", { name: "Projects" }).click();
  const last = projects.at(-1)!;
  await desktop.getByRole("link", { name: last.title }).click();

  const popup = page.getByRole("dialog", { name: last.title });
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(desktop).toBeVisible();
});

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 768, height: 1024 }, { width: 390, height: 780 }]) {
  test(`the popup leaves every cover in view at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    await click(page, MONITOR);
    await page.getByRole("button", { name: "Projects" }).click();
    await page.getByRole("link", { name: projects[0].title }).click();
    const box = (await page.getByRole("dialog", { name: projects[0].title }).boundingBox())!;

    projects.forEach((_, index) => {
      const cover = coverOnScreen(index, viewport);
      expect(cover.left).toBeGreaterThanOrEqual(0);
      expect(cover.top).toBeGreaterThanOrEqual(0);
      // Clear of the popup on one side or the other.
      expect(cover.right <= box.x || cover.bottom <= box.y).toBe(true);
    });
  });
}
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
  await click(page, MONITOR);
  await expect(page.getByRole("dialog", { name: "Computer" })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

  async function tap(page: Page, point: Point, project: typeof onScreen | typeof fromChair = onScreen) {
    const { x, y } = project(page, point);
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

    await tap(page, SHEET);
    await expect(page.getByRole("button", { name: "Back to the room" })).toBeVisible();

    const request = context.waitForEvent("request", (r) => r.url().endsWith(profile.resume));
    await tap(page, SHEET, fromChair);
    await expect(label(page)).toHaveText("Resume");
    await tap(page, SHEET, fromChair);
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
