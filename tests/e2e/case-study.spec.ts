import { expect, test } from "@playwright/test";
import { getProjects } from "../../lib/content";

const projects = getProjects();

for (const project of projects) {
  test(`direct visit shows ${project.slug}`, async ({ page }) => {
    await page.goto(`/projects/${project.slug}`);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.getByText(project.summary)).toBeVisible();
    await expect(page.getByText(project.role, { exact: true })).toBeVisible();
    await expect(page.getByText(project.stack.join(", "), { exact: true })).toBeVisible();
    for (const name of ["Problem", "Approach", "Result"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }

    const cover = page.getByRole("img", { name: project.coverAlt });
    await expect(cover).toBeVisible();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

    const links = page.getByRole("list", { name: "Project links" }).getByRole("link");
    const expected = [project.demo, project.repo].filter(Boolean);
    await expect(links).toHaveCount(expected.length);
    for (const [index, href] of expected.entries()) {
      await expect(links.nth(index)).toHaveAttribute("href", href!);
    }
  });

  test(`link preview describes ${project.slug}`, async ({ page, request }) => {
    await page.goto(`/projects/${project.slug}`);
    const meta = (property: string) => page.locator(`meta[property="${property}"]`);

    await expect(meta("og:title")).toHaveAttribute("content", project.title);
    await expect(meta("og:description")).toHaveAttribute("content", project.summary);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", project.summary);

    const image = await meta("og:image").getAttribute("content");
    expect(image).toMatch(/^https?:\/\//);
    const response = await request.get(new URL(image!).pathname);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  });
}

test("an unknown address shows not found with a way back", async ({ page }) => {
  const response = await page.goto("/projects/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();

  await page.getByRole("link", { name: "Back to the portfolio" }).click();
  await expect(page).toHaveURL(/\/text$/);
});
