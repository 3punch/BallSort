import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createPuzzle } from "../../src/puzzle.js";

async function ready(page) {
  await page.goto("/");
  await expect(page.locator(".tube-group")).toHaveCount(9);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
  await page.evaluate(() => document.fonts.ready);
}
async function noOverflow(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
}
async function tapMove(page, from, to) {
  await page.locator(".tube-group").nth(from).tap();
  await page.locator(".tube-group").nth(to).tap();
}
function state(page) {
  return page.evaluate(() => {
    // Exercise the same pending-save flush as a real reload/app switch.
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("purr-session-v2"));
  });
}

test("touch layout keeps navigation, tubes and key controls usable", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await ready(page);
  await noOverflow(page);
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  for (const selector of [
    ".header-actions .avatar",
    ".pause-button",
    ".tube-group",
    ".controls>button",
    ".mobile-nav button",
  ])
    for (const el of await page.locator(selector).all()) {
      const box = await el.boundingBox();
      expect(box.width, selector).toBeGreaterThanOrEqual(44);
      expect(box.height, selector).toBeGreaterThanOrEqual(44);
    }
  await page.getByRole("button", { name: "Play board", exact: true }).tap();
  await expect(page.locator(".game-panel")).toBeInViewport({ ratio: 0.1 });
  const nav = await page.locator(".mobile-nav").boundingBox(),
    controls = await page.locator(".controls").boundingBox();
  expect(controls.y + controls.height).toBeLessThanOrEqual(nav.y);
  const panel = await page.locator(".game-panel").boundingBox();
  if (page.viewportSize().height >= 740) {
    expect(
      controls.y - (panel.y + panel.height),
      "play panel keeps a safe gap above the fixed toolbar",
    ).toBeGreaterThanOrEqual(8);
  } else {
    await page
      .locator(".tube-group")
      .last()
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    const tube = await page.locator(".tube-group").last().boundingBox();
    expect(tube.y + tube.height).toBeLessThanOrEqual(controls.y);
  }
  expect(errors).toEqual([]);
});

test("touch move, undo and reload preserve the running puzzle", async ({
  page,
}) => {
  await ready(page);
  const [from, to] = createPuzzle(1).solution[0];
  await tapMove(page, from, to);
  expect((await state(page)).spent).toBe(1);
  const moved = (await state(page)).board;
  await page.reload();
  await expect(page.locator(".tube-group")).toHaveCount(9);
  expect((await state(page)).board).toEqual(moved);
  await page.locator(".controls button").first().tap();
  expect((await state(page)).board).toEqual(createPuzzle(1).board);
});

test("mobile settings edit profile, appearance and restore preferences", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Display name", exact: true })
    .fill("Mochi mobile");
  expect(
    await page
      .getByRole("textbox", { name: "Display name" })
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(16);
  await page
    .getByRole("button", { name: "Choose Ginger avatar", exact: true })
    .tap();
  await page.getByRole("tab", { name: "Appearance", exact: true }).tap();
  await page
    .getByRole("button", { name: "Forest hideaway", exact: true })
    .tap();
  await page.getByRole("button", { name: "Sage", exact: true }).tap();
  await noOverflow(page);
  await page.getByRole("button", { name: "Close menu", exact: true }).tap();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "forest");
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  await expect(page.getByRole("textbox", { name: "Display name" })).toHaveValue(
    "Mochi mobile",
  );
});

test("mode browsing and final chapter work on narrow screens without unlocking levels", async ({
  page,
}) => {
  await ready(page);
  await page
    .getByRole("button", { name: "Browse game modes", exact: true })
    .tap();
  await expect(page.locator(".mode-card")).toHaveCount(7);
  await page.locator(".mode-card").filter({ hasText: "Nine lives" }).tap();
  await expect(page.locator(".life-meter")).toBeVisible();
  await page.getByRole("button", { name: "Browse levels", exact: true }).tap();
  await page.getByLabel("Chapter", { exact: true }).selectOption("19");
  await expect(page.getByTitle("Level 1000 · locked")).toBeDisabled();
  await noOverflow(page);
  await page.getByRole("button", { name: "Close menu" }).tap();
});

test("landscape dialog stays scrollable and controls remain reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await ready(page);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  await page.getByRole("tab", { name: "Sound", exact: true }).tap();
  await page
    .getByRole("button", {
      name: "Select soundtrack A heartbeat ahead",
      exact: true,
    })
    .tap();
  await expect(page.locator(".audio-now b")).toHaveText("A heartbeat ahead");
  await noOverflow(page);
  const dialog = await page.getByRole("dialog").boundingBox();
  expect(dialog.height).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Close menu" }).tap();
});

test("focus stays in the menu and returns to its trigger", async ({ page }) => {
  await ready(page);
  const trigger = page.getByRole("button", {
    name: "Your settings",
    exact: true,
  });
  await trigger.click();
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(
      () => !!document.activeElement.closest('[role="dialog"]'),
    ),
  ).toBe(true);
  await page.getByRole("tab", { name: "Appearance", exact: true }).click();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Sound", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("WCAG checks cover the board and user settings", async ({
  page,
}, testInfo) => {
  await ready(page);
  const board = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  if (board.violations.length)
    await testInfo.attach("board-axe.json", {
      body: JSON.stringify(board.violations, null, 2),
      contentType: "application/json",
    });
  expect(
    board.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        reason: n.failureSummary,
      })),
    })),
  ).toEqual([]);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  const settings = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  if (settings.violations.length)
    await testInfo.attach("settings-axe.json", {
      body: JSON.stringify(settings.violations, null, 2),
      contentType: "application/json",
    });
  expect(
    settings.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        reason: n.failureSummary,
      })),
    })),
  ).toEqual([]);
});

test("repeated portrait and landscape changes do not overflow or lose progress", async ({
  page,
}) => {
  await ready(page);
  const move = createPuzzle(1).solution[0];
  await tapMove(page, ...move);
  const board = (await state(page)).board;
  for (const viewport of [
    { width: 430, height: 932 },
    { width: 844, height: 390 },
    { width: 320, height: 740 },
    { width: 393, height: 851 },
  ]) {
    await page.setViewportSize(viewport);
    await noOverflow(page);
    await expect(
      page.getByRole("button", { name: "Browse game modes" }),
    ).toBeVisible();
    expect((await state(page)).board).toEqual(board);
  }
});

test("sound settings remain independent and the close control stays reachable after scrolling", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  await page.getByRole("tab", { name: "Sound", exact: true }).tap();
  await page
    .getByRole("button", {
      name: "Select soundtrack A heartbeat ahead",
      exact: true,
    })
    .tap();
  await expect(page.locator(".audio-now b")).toHaveText("A heartbeat ahead");
  const close = await page
    .getByRole("button", { name: "Close menu" })
    .boundingBox();
  expect(close.y).toBeGreaterThanOrEqual(0);
  expect(close.y + close.height).toBeLessThanOrEqual(
    page.viewportSize().height,
  );
  const effects = page.getByRole("checkbox", { name: /Little meows/ });
  await effects.uncheck();
  await page.getByRole("button", { name: "Close menu" }).tap();
  await expect(
    page.getByRole("button", { name: "Enable meow effects" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator(".music-info strong")).toContainText(
    "A heartbeat ahead",
  );
});

test("accessibility checks cover sound, appearance and level browsing", async ({
  page,
}, testInfo) => {
  await ready(page);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  for (const tab of ["Appearance", "Sound", "Progress"]) {
    await page.getByRole("tab", { name: tab, exact: true }).tap();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    if (report.violations.length)
      await testInfo.attach(tab + "-axe.json", {
        body: JSON.stringify(report.violations, null, 2),
        contentType: "application/json",
      });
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
  await page.getByRole("button", { name: "Close menu" }).tap();
  await page.getByRole("button", { name: "Browse levels", exact: true }).tap();
  const report = await new AxeBuilder({ page })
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
});

test("damaged local data falls back to a playable mobile game", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem("purr-session-v2", "{invalid");
    localStorage.setItem("purr-profile", '{"name":null,"avatar":999}');
    localStorage.setItem(
      "purr-audio-settings",
      '{"selection":"__proto__","volume":"loud"}',
    );
  });
  await ready(page);
  await page.getByRole("button", { name: "Your settings", exact: true }).tap();
  await expect(page.getByRole("textbox", { name: "Display name" })).toHaveValue(
    "Cat person",
  );
  await expect(
    page.locator('.profile-avatars button[aria-pressed="true"]'),
  ).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("user motion preference removes transfers without blocking touch gameplay", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    localStorage.setItem("purr-preferences", JSON.stringify({ motion: false })),
  );
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "calm");
  expect(
    await page
      .locator(".tube-group")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await tapMove(page, ...createPuzzle(1).solution[0]);
  expect((await state(page)).spent).toBe(1);
  await expect(page.locator(".flying-cat")).toHaveCount(0);
});

test("alternate themes retain readable controls and no accessibility violations", async ({
  page,
}, testInfo) => {
  await ready(page);
  for (const name of ["Forest hideaway", "Cocoa café"]) {
    await page
      .getByRole("button", { name: "Your settings", exact: true })
      .tap();
    await page.getByRole("tab", { name: "Appearance", exact: true }).tap();
    await page.getByRole("button", { name, exact: true }).tap();
    await page.getByRole("button", { name: "Close menu" }).tap();
    await noOverflow(page);
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    if (report.violations.length)
      await testInfo.attach(name + "-axe.json", {
        body: JSON.stringify(report.violations, null, 2),
        contentType: "application/json",
      });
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
});

test("short phone viewports can scroll the last tube clear of both fixed bars", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await ready(page);
  await page.getByRole("button", { name: "Play board", exact: true }).tap();
  await page
    .locator(".tube-group")
    .last()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  const tube = await page.locator(".tube-group").last().boundingBox(),
    controls = await page.locator(".controls").boundingBox(),
    header = await page.locator("header").boundingBox();
  expect(tube.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(tube.y + tube.height).toBeLessThanOrEqual(controls.y);
  await noOverflow(page);
});

test("full-motion transfers unlock on animation end and save without a lifecycle flush", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page);
  await tapMove(page, ...createPuzzle(1).solution[0]);
  const flight = page.locator(".flying-cat");
  await expect(flight).toHaveCount(1);
  expect(
    await flight.evaluate((el) =>
      parseFloat(getComputedStyle(el).animationDuration),
    ),
  ).toBeLessThanOrEqual(0.32);
  await expect(flight).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("purr-session-v2"))?.spent,
      ),
    )
    .toBe(1);
  await page.getByRole("button", { name: "Undo", exact: true }).tap();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("purr-session-v2"))?.history.length,
      ),
    )
    .toBe(0);
});
