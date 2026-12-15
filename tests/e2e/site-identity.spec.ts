import { expect, test, type Locator, type Page } from "@playwright/test";
import { getProfile, getProjects } from "../../lib/content";
import { skipArrival } from "./arrival";

const profile = getProfile();
const projects = getProjects();
const PAGES = ["/text", `/projects/${projects[0].slug}`];

for (const path of PAGES) {
  test(`${path} uses the site's two typefaces`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);

    const family = (selector: string) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).fontFamily);
    expect(await family("h1")).toMatch(/^"?Fraunces/);
    expect(await family("main p")).toMatch(/^"?Nunito Sans/);
    // Loaded, not just named.
    const loaded = await page.evaluate(() =>
      [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/["']/g, "")),
    );
    expect(loaded).toContain("Fraunces");
    expect(loaded).toContain("Nunito Sans");
  });
}

async function expectButtons(page: Page, links: Locator) {
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index++) {
    const link = links.nth(index);
    const box = (await link.boundingBox())!;
    expect(box.height, await link.innerText()).toBeGreaterThanOrEqual(44);
    // A button, not an underlined link.
    expect(await link.evaluate((element) => getComputedStyle(element).textDecorationLine)).toBe("none");
  }
}

test("main actions on the text version are buttons", async ({ page }) => {
  await page.goto("/text");
  await expectButtons(page, page.locator(`main a[href="${profile.resume}"], main a[href^="mailto:"]`));
});

test("a project's demo and repository are buttons", async ({ page }) => {
  const project = projects.find((p) => p.demo || p.repo)!;
  await page.goto(`/projects/${project.slug}`);
  await expectButtons(page, page.getByRole("list", { name: "Project links" }).getByRole("link"));
});

for (const path of ["/text", `/projects/${projects[0].slug}`, "/no-such-page"]) {
  test(`${path} has the site's header and footer`, async ({ page }) => {
    await page.goto(path);

    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: profile.name })).toHaveAttribute("href", "/");
    const nav = header.getByRole("navigation", { name: "Site" });
    for (const [name, href] of [["Projects", "/text#projects"], ["About", "/text#about"], ["Experience", "/text#skills"], ["Contact", "/text#contact"]]) {
      await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
    const resume = nav.getByRole("link", { name: /^Resume/ });
    await expect(resume).toHaveAttribute("href", profile.resume);
    await expect(resume).toHaveAttribute("target", "_blank");
    await expectButtons(page, resume);

    const footer = page.getByRole("contentinfo");
    for (const href of [`mailto:${profile.email}`, profile.linkedin, profile.github]) {
      await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await expect(footer).toContainText("Credits");
    await expect(footer.getByRole("link", { name: "CC BY 4.0" })).toBeVisible();
    // Each author whose licence asks for credit, as listed in ASSETS.md.
    for (const author of ["Jari-Pekka", "stamvrahnos", "kubassa"]) {
      await expect(footer.getByRole("link", { name: author })).toBeVisible();
    }
  });
}

test("only the text version makes the name its main heading", async ({ page }) => {
  await page.goto("/text");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
  await page.goto(`/projects/${projects[0].slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(projects[0].title);
});

test("the home page has a link preview with a picture", async ({ page, request }) => {
  await skipArrival(page);
  await page.goto("/");
  const meta = (property: string) => page.locator(`meta[property="${property}"]`);
  await expect(page).toHaveTitle(profile.name);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", profile.tagline);
  await expect(meta("og:title")).toHaveAttribute("content", profile.name);
  await expect(meta("og:description")).toHaveAttribute("content", profile.tagline);
  await expect(meta("og:image:width")).toHaveAttribute("content", "1200");
  await expect(meta("og:image:height")).toHaveAttribute("content", "630");
  await expect(meta("og:image:alt")).toHaveAttribute("content", /.+/);

  const image = await meta("og:image").getAttribute("content");
  expect(image).toMatch(/^https?:\/\//);
  const response = await request.get(new URL(image!).pathname + new URL(image!).search);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("case studies keep their own cover as the preview", async ({ page }) => {
  const project = projects[0];
  await page.goto(`/projects/${project.slug}`);
  const images = await page.locator('meta[property="og:image"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
  expect(images).toHaveLength(1);
  expect(new URL(images[0]!).pathname).toBe(project.cover);
});

test("fonts come from this site only", async ({ page, baseURL }) => {
  const fonts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.push(request.url());
  });
  await page.goto("/text");
  await page.evaluate(() => document.fonts.ready);

  expect(fonts.length).toBeGreaterThan(0);
  for (const url of fonts) expect(new URL(url).origin).toBe(new URL(baseURL!).origin);
});
