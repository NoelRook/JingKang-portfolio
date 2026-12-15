import { expect, test } from "@playwright/test";
import { getProjects } from "../../lib/content";

// The last is an address with nothing at it, which shows the not-found page.
const paths = ["/text", ...getProjects().map((project) => `/projects/${project.slug}`), "/no-such-page"];

for (const path of paths) {
  test(`every link on ${path} is reachable by Tab with visible focus`, async ({ page }) => {
    await page.goto(path);
    // Header, page and footer, in the order they appear.
    const links = page.locator("body a[href]");
    const count = await links.count();
    expect(count).toBeGreaterThan(0);

    for (let index = 0; index < count; index++) {
      await page.keyboard.press("Tab");
      await expect(links.nth(index)).toBeFocused();
      await expect(links.nth(index)).toHaveCSS("outline-style", "solid");
    }
  });

  test(`headings and images on ${path} are described in order`, async ({ page }) => {
    await page.goto(path);
    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((headings) => headings.map((h) => Number(h.tagName[1])));

    expect(levels[0]).toBe(1);
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.slice(1).forEach((level, index) => expect(level - levels[index]).toBeLessThanOrEqual(1));
    await expect(page.locator("img:not([alt]), img[alt='']")).toHaveCount(0);
  });
}
