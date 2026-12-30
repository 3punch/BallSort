import { test, expect } from "@playwright/test";

const almostSolved = () =>
  Array.from({ length: 8 }, (_, i) => Array(4).fill(i)).concat([[]]);
async function seed(page, board, records = {}) {
  await page.addInitScript(
    ({ board, records }) => {
      localStorage.setItem(
        "purr-session-v2",
        JSON.stringify({
          level: 1,
          mode: "classic",
          board,
          history: [],
          seconds: 0,
          spent: 0,
          date: "2026-12-09",
        }),
      );
      localStorage.setItem("purr-records", JSON.stringify(records));
    },
    { board, records },
  );
  await page.goto("/");
  await expect(page.locator(".tube-group")).toHaveCount(9);
}

test("completing a family restores nature and undo restores the previous world", async ({
  page,
}) => {
  const board = almostSolved();
  board[0].pop();
  board[1].pop();
  board[8] = [0, 1];
  await seed(page, board);
  await expect(page.locator(".world-count")).toHaveText("6 / 8 restored");
  await page.locator(".tube-group").nth(8).tap();
  await page.locator(".tube-group").nth(1).tap();
  await expect(page.locator(".world-count")).toHaveText("7 / 8 restored");
  await page.getByRole("button", { name: "Undo", exact: true }).tap();
  await expect(page.locator(".world-count")).toHaveText("6 / 8 restored");
});

test("a win funds decorations once and purchases survive reloads", async ({
  page,
}) => {
  const board = almostSolved();
  board[0].pop();
  board[8] = [0];
  await seed(page, board);
  await page.locator(".tube-group").nth(8).tap();
  await page.locator(".tube-group").nth(0).tap();
  await expect(page.locator(".world-count")).toHaveText("8 / 8 restored");
  await expect(page.locator(".world-wallet b")).toHaveText("6");
  await page.locator(".island-builder summary").tap();
  await page
    .getByRole("button", { name: "Build Rare fern for 4 dewdrops" })
    .tap();
  await expect(page.locator(".world-wallet b")).toHaveText("2");
  await page.getByRole("button", { name: "Switch island to day" }).tap();
  // Remove one-time fixture injection so reload exercises genuine saved state.
  await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
  });
  const snapshot = await page.evaluate(() => ({
    island: localStorage.getItem("purr-island-v1"),
    records: localStorage.getItem("purr-records"),
  }));
  const fresh = await page.context().newPage();
  await fresh.addInitScript((snapshot) => {
    localStorage.setItem("purr-island-v1", snapshot.island);
    localStorage.setItem("purr-records", snapshot.records);
  }, snapshot);
  await fresh.goto("/");
  await expect(fresh.locator(".world-wallet b")).toHaveText("2");
  await expect(
    fresh.getByRole("button", { name: "Switch island to night" }),
  ).toBeAttached();
  await fresh.locator(".island-builder summary").tap();
  await expect(
    fresh.getByRole("button", { name: "Rare fern, built" }),
  ).toBeDisabled();
  await fresh.reload();
  await expect(fresh.locator(".world-wallet b")).toHaveText("2");
  await fresh.close();
});

test("island workshop is accessible and honors reduced motion", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await seed(page, almostSolved(), {
    "classic:1": { stars: 3, moves: 20, seconds: 30 },
  });
  await page.locator(".island-builder summary").tap();
  await page
    .getByRole("button", { name: "Build Rare fern for 4 dewdrops" })
    .tap();
  await expect(
    page.getByRole("button", { name: "Rare fern, built" }),
  ).toBeDisabled();
  for (const night of [true, false]) {
    if (!night)
      await page.getByRole("button", { name: "Switch island to day" }).tap();
    const report = await new AxeBuilder({ page })
      .include(".living-world")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      report.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          reason: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
  expect(
    await page
      .locator(".world-element")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
});
