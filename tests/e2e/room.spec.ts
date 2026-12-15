import { expect, test, type Page } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { DESK_TOP } from "../../components/room/dimensions";
import { cameraPosition, DESK_Z, FOV, PC, TARGET } from "../../components/room/layout";
import { getProfile } from "../../lib/content";
import { skipArrival } from "./arrival";

const profile = getProfile();
const SIDES = ["window", "door", "tv", "shelf"] as const;

// The arrival sequence has its own tests; these start in the whole room and stay there.
test.beforeEach(({ page }) => skipArrival(page));

// Some tests intercept downloads, which may still be in flight when the page closes.
test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

async function openRoom(page: Page) {
  await page.goto("/");
  await expect(page.locator("canvas[data-wall-door]")).toBeVisible();
}

async function hiddenWalls(page: Page) {
  const canvas = page.locator("canvas");
  const states = await Promise.all(SIDES.map((side) => canvas.getAttribute(`data-wall-${side}`)));
  return SIDES.filter((_, index) => states[index] === "hidden");
}

/** Waits long enough for the camera to move and the scene to be redrawn. */
async function frames(page: Page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))),
  );
}

async function expectTextVersion(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
  await expect(page.getByRole("region", { name: "Projects" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("navigation", { name: "Site" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toContainText("Credits");
  await expect(page.locator("canvas")).toHaveCount(0);
}

test("the home page shows the room without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    // Visit counting only exists on Vercel, so its script is missing locally.
    if (message.type() === "error" && !message.location().url.includes("/_vercel/")) errors.push(message.text());
  });

  await openRoom(page);
  await frames(page);
  expect(errors).toEqual([]);
});

for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 780 }]) {
  test(`the opening view shows the window, TV and shelf walls at ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openRoom(page);
    await frames(page);
    expect(await hiddenWalls(page)).toEqual(["door"]);
  });
}

test.describe("the window follows Singapore time", () => {
  // Far from Singapore, so using the visitor's own clock would fail.
  test.use({ timezoneId: "America/New_York" });

  test("day turns to night while the page is open", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-14T18:58:00+08:00") });
    await page.goto("/");
    const room = page.getByTestId("cozy-room");
    await expect(room).toHaveAttribute("data-sky", "day");
    await page.clock.fastForward("03:00");
    await expect(room).toHaveAttribute("data-sky", "night");
  });
});

test.describe("full turn", () => {
  async function turn(page: Page, drag: (from: number, to: number, y: number) => Promise<void>) {
    await openRoom(page);
    const { width, height } = page.viewportSize()!;
    const seen = new Set<string>();

    for (let step = 0; step < 16; step++) {
      await drag(width * 0.8, width * 0.55, height * 0.5);
      await frames(page);
      const hidden = await hiddenWalls(page);
      // Never the whole room hidden, and always something out of the way.
      expect(hidden.length).toBeGreaterThanOrEqual(1);
      expect(hidden.length).toBeLessThanOrEqual(2);
      hidden.forEach((side) => seen.add(side));
    }
    expect([...seen].sort()).toEqual([...SIDES].sort());
  }

  test("with a mouse", async ({ page }) => {
    // Sixteen drags of a software-rendered room run close to the usual limit.
    test.slow();
    await page.setViewportSize({ width: 800, height: 600 });
    await turn(page, async (from, to, y) => {
      await page.mouse.move(from, y);
      await page.mouse.down();
      await page.mouse.move(to, y, { steps: 5 });
      await page.mouse.up();
    });
  });

  test.describe("on a touch screen", () => {
    test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

    test("with a finger", async ({ page }) => {
      // Sixteen drags of a software-rendered room run close to the usual limit.
      test.slow();
      const session = await page.context().newCDPSession(page);
      const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number, y?: number) =>
        session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x === undefined ? [] : [{ x, y: y! }],
        });

      await turn(page, async (from, to, y) => {
        await touch("touchStart", from, y);
        for (let i = 1; i <= 5; i++) await touch("touchMove", from + ((to - from) * i) / 5, y);
        await touch("touchEnd");
      });
    });
  });
});

/** Holds back or refuses the file that contains the room. */
async function interceptRoomCode(page: Page, action: "abort" | "delay") {
  await page.route("**/_next/static/**/*.js", async (route) => {
    const response = await route.fetch();
    if (!(await response.text()).includes("cozy-room")) return route.fulfill({ response });
    if (action === "abort") return route.abort();
    await new Promise((done) => setTimeout(done, 5000));
    return route.fulfill({ response });
  });
}

test("the text version link is out of sight until reached by keyboard", async ({ page }) => {
  await openRoom(page);
  const link = page.getByRole("link", { name: "Text version" });
  expect((await link.boundingBox())!.width).toBeLessThanOrEqual(1);
  await link.focus();
  expect((await link.boundingBox())!.width).toBeGreaterThan(50);
});

test("the text version link works while the room is still loading", async ({ page }) => {
  await interceptRoomCode(page, "delay");
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByText("Setting up the room")).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Text version" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/text$/);
});

test("walls appear first and furniture arrives as it downloads", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.gltf", async (route) => {
    await held;
    await route.continue();
  });
  await openRoom(page);
  const canvas = page.locator("canvas");

  // Walls and the parts made in code are up while the models are still on their way.
  await expect(canvas).toHaveAttribute("data-wall-window", "shown");
  await expect(canvas).toHaveAttribute("data-placed-shelf", "dropped");
  await expect(canvas).not.toHaveAttribute("data-placed-desk", /./);

  release();
  await expect(canvas).toHaveAttribute("data-placed-desk", "dropped");
  await expect(canvas).toHaveAttribute("data-placed-chair", "dropped");
});

test("a mouse that is slow to download holds nothing else back", async ({ page }) => {
  // Never answered while the test runs.
  await page.route("**/models/computer-mouse.glb", () => {});
  await openRoom(page);
  const canvas = page.locator("canvas");
  for (const name of ["desk", "keyboard", "monitors", "paper", "phone", "chair"]) {
    await expect(canvas).toHaveAttribute(`data-placed-${name}`, /./);
  }

  // The room still works: the keyboard leads to the chair.
  const { width, height } = page.viewportSize()!;
  const camera = new PerspectiveCamera(FOV, width / height);
  camera.position.copy(cameraPosition(width, height));
  camera.lookAt(new Vector3(...TARGET));
  camera.updateMatrixWorld();
  const keyboard = new Vector3(PC.x - 0.1, DESK_TOP + 0.03, DESK_Z + 0.14).project(camera);
  await page.mouse.click(((keyboard.x + 1) / 2) * width, ((1 - keyboard.y) / 2) * height);
  await expect(page.getByRole("button", { name: "Back to the room" })).toBeVisible();
});

test("with reduced motion nothing drops in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoom(page);
  for (const name of ["desk", "chair", "shelf", "wardrobe", "tv"]) {
    await expect(page.locator("canvas")).toHaveAttribute(`data-placed-${name}`, "instantly");
  }
});

test("a model that fails to download shows the text version", async ({ page }) => {
  await page.route("**/*.gltf", (route) => route.abort());
  await page.goto("/");
  await expectTextVersion(page);
});

test("a failed download of the room shows the text version", async ({ page }) => {
  await interceptRoomCode(page, "abort");
  await page.goto("/");
  await expectTextVersion(page);
});

test("a browser without 3D gets the text version", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : original.apply(this, [type, ...rest] as never);
    } as typeof original;
  });
  await page.goto("/");
  await expectTextVersion(page);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the home page shows the text version", async ({ page }) => {
    await page.goto("/");
    await expectTextVersion(page);
    await expect(page.getByText("Setting up the room")).toBeHidden();
  });
});
