import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = () => new Promise((r) => setTimeout(r, 80));
let dom;
async function launch(storage = {}) {
  dom?.window.close();
  dom = new JSDOM('<!doctype html><div id="root"></div>', {
    url: "https://game.example",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  for (const [k, v] of Object.entries(storage))
    dom.window.localStorage.setItem(k, v);
  dom.window.eval(js);
  await wait();
  for (
    let i = 0;
    i < 10 && !dom.window.document.documentElement.dataset.theme;
    i++
  )
    await wait();
  return dom.window.document;
}
async function click(el) {
  assert.ok(el);
  el.click();
  await wait();
}
try {
  let d = await launch();
  let before =
    (dom.window.dispatchEvent(new dom.window.Event("pagehide")),
    dom.window.localStorage.getItem("purr-session-v2"));
  await click(d.querySelector(".customize-button"));
  assert.ok(d.querySelector(".custom-preview"));
  await click(d.querySelectorAll(".theme-options button")[1]);
  await click(d.querySelector('[aria-label="Sage"]'));
  await click(d.querySelectorAll(".glass-options button")[2]);
  await click(d.querySelector(".custom-toggles input"));
  assert.equal(d.documentElement.dataset.theme, "forest");
  assert.equal(d.documentElement.dataset.accent, "sage");
  assert.equal(d.documentElement.dataset.glass, "etched");
  assert.equal(d.documentElement.dataset.motion, "calm");
  const prefs = dom.window.localStorage.getItem("purr-preferences");
  const saved = JSON.parse(
    (dom.window.dispatchEvent(new dom.window.Event("pagehide")),
    dom.window.localStorage.getItem("purr-session-v2")),
  );
  assert.deepEqual(
    saved.board,
    JSON.parse(before).board,
    "cosmetic settings must not reset the puzzle",
  );
  d = await launch({
    "purr-preferences": prefs,
    "purr-session-v2": JSON.stringify(saved),
  });
  assert.equal(d.documentElement.dataset.theme, "forest");
  assert.equal(d.documentElement.dataset.motion, "calm");
  await click(d.querySelector(".journey-heading button"));
  assert.equal(d.querySelectorAll(".level-grid button").length, 50);
  assert.equal(d.querySelectorAll(".chapter-toolbar option").length, 20);
  const select = d.querySelector('[aria-label="Chapter"]');
  select.value = "19";
  select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  await wait();
  assert.ok(d.querySelector(".level-grid").textContent.includes("1000"));
  assert.equal(
    d.querySelectorAll(".level-grid button:not(:disabled)").length,
    0,
    "late chapters stay locked",
  );
  dom.window.document.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await wait();
  await click(d.querySelector(".customize-button"));
  await click(d.querySelector(".reset-custom"));
  assert.equal(d.documentElement.dataset.theme, "midnight");
  assert.equal(d.documentElement.dataset.motion, "full");
  const board = Array.from({ length: 8 }, (_, i) => Array(4).fill(i)).concat([
    [],
  ]);
  d = await launch({
    "purr-session-v2": JSON.stringify({
      board,
      mode: "classic",
      level: 1000,
      seconds: 100,
      history: [],
      spent: 60,
    }),
  });
  assert.ok(
    d.querySelector(".win-overlay .primary").textContent.includes("You did it"),
  );
  await click(d.querySelector(".win-overlay .primary"));
  assert.equal(
    JSON.parse(
      (dom.window.dispatchEvent(new dom.window.Event("pagehide")),
      dom.window.localStorage.getItem("purr-session-v2")),
    ).level,
    1,
    "campaign ends cleanly without level 1001",
  );
  console.log(
    "Customization UI checks passed: live theme/accent/glass/motion, persistence, reset, unchanged game, 20 chapters and locked final levels.",
  );
} finally {
  dom?.window.close();
}
