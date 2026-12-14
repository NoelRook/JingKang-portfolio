import { expect, test } from "@playwright/test";
import { getProfile, getProjects } from "../../lib/content";

const profile = getProfile();
const projects = getProjects();

test("the home page redirects temporarily to the text version", async ({ request }) => {
  const response = await request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe("/text");
});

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
    await expect(page.locator(`a[href="${href}"]`)).toBeVisible();
  }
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
