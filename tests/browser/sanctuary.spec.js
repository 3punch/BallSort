import { test, expect } from "@playwright/test";

async function loadedArt(page, theme) {
  const image = page.locator(".sanctuary-scene img");
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((el) => el.complete && el.naturalWidth > 0))
    .toBe(true);
  expect(await image.evaluate((el) => el.currentSrc)).toContain(theme + "-");
}

test("sanctuary theme switches artwork, persists, and keeps the board untouched", async ({
  page,
}) => {
  await page.goto("/");
  await loadedArt(page, "midnight");
  const cats = await page.locator(".tube-group").allTextContents();
  await page.getByRole("button", { name: "Choose your sanctuary" }).tap();
  await expect(
    page.getByRole("tab", { name: "Appearance", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page
    .getByRole("button", { name: "Forest hideaway", exact: true })
    .tap();
  await page.getByRole("button", { name: "Close menu" }).tap();
  await loadedArt(page, "forest");
  expect(await page.locator(".tube-group").allTextContents()).toEqual(cats);
  await page.reload();
  await loadedArt(page, "forest");
  await expect(
    page.getByRole("button", { name: "Choose your sanctuary" }),
  ).toContainText("fern");
});

test("missing artwork falls back to the original vector scene without blocking play", async ({
  page,
}) => {
  await page.route("**/*.webp", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".scene-window")).toBeAttached();
  await expect(page.locator(".sanctuary-scene")).toHaveCount(0);
  await expect(page.locator(".tube-group")).toHaveCount(9);
  await page.locator(".tube-group").first().tap();
  await expect(page.locator(".tube-group").first()).toHaveClass(/selected/);
});

test("initial page requests only the current sanctuary, with reserved image geometry", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (request) => {
    if (request.resourceType() === "image" && request.url().includes(".webp"))
      requests.push(request.url());
  });
  await page.goto("/");
  await loadedArt(page, "midnight");
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every((url) => url.includes("midnight-"))).toBe(true);
  const image = page.locator(".sanctuary-scene img");
  await expect(image).toHaveAttribute("width", "960");
  await expect(image).toHaveAttribute("height", "640");
  expect(await image.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    "none",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
});
