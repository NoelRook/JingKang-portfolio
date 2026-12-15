import { expect, test } from "@playwright/test";
import { getProfile, getProjects } from "../../lib/content";

const profile = getProfile();
const projects = getProjects();

test("shows every section", async ({ page }) => {
  await page.goto("/text");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
  for (const name of ["Projects", "About", "Skills and experience", "Resume", "Contact"]) {
    await expect(page.getByRole("region", { name })).toBeVisible();
  }
  for (const project of projects) {
    await expect(page.getByRole("link", { name: project.title, exact: true })).toBeVisible();
  }
  for (const href of [`mailto:${profile.email}`, profile.linkedin, profile.github]) {
    await expect(page.getByRole("region", { name: "Contact" }).locator(`a[href="${href}"]`)).toBeVisible();
  }
});

test("each project is listed with its cover", async ({ page }) => {
  await page.goto("/text");
  const list = page.getByRole("region", { name: "Projects" }).getByRole("listitem");
  await expect(list).toHaveCount(projects.length);
  for (const [index, project] of projects.entries()) {
    const cover = list.nth(index).getByRole("img", { name: project.coverAlt });
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("About shows the owner's photo", async ({ page }) => {
  await page.goto("/text");
  const photo = page.getByRole("region", { name: "About" }).getByRole("img", { name: `Photo of ${profile.name}` });
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("nothing runs off the side, and covers sit above their text", async ({ page }) => {
    await page.goto("/text");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const first = page.getByRole("region", { name: "Projects" }).getByRole("listitem").first();
    const cover = (await first.getByRole("img").boundingBox())!;
    const title = (await first.getByRole("heading").boundingBox())!;
    expect(cover.y + cover.height).toBeLessThanOrEqual(title.y);
  });
});

test("every internal link leads somewhere", async ({ page, request }) => {
  await page.goto("/text");
  const hrefs = await page.locator("a[href]").evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  const internal = hrefs.filter((href) => href.startsWith("/") || href.startsWith("#"));
  expect(internal.length).toBeGreaterThan(projects.length);

  for (const href of internal) {
    if (href.startsWith("#")) {
      await expect(page.locator(`[id="${href.slice(1)}"]`)).toHaveCount(1);
    } else {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  }
});

test("the resume is a PDF that opens in a new tab", async ({ page, request }) => {
  await page.goto("/text");
  const link = page.getByRole("link", { name: /Resume \(PDF/ });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("href", profile.resume);

  const response = await request.get(profile.resume);
  expect(response.headers()["content-type"]).toBe("application/pdf");
});
