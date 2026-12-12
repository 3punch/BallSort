import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { createPuzzle } from "../src/puzzle.js";
const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));
let dom;
async function launch(mode, overrides = {}) {
  dom?.window.close();
  dom = new JSDOM('<!doctype html><div id="root"></div>', {
    url: "https://game.example",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  dom.window.localStorage.setItem(
    "purr-session-v2",
    JSON.stringify({
      mode,
      board: createPuzzle(1).board,
      level: 1,
      seconds: 0,
      spent: 0,
      history: [],
      ...overrides,
    }),
  );
  dom.window.eval(js);
  await wait();
  return dom.window.document;
}
function state() {
  return JSON.parse(
    (dom.window.dispatchEvent(new dom.window.Event("pagehide")),
    dom.window.localStorage.getItem("purr-session-v2")),
  );
}
async function click(el) {
  assert.ok(el);
  el.click();
  await wait();
}
function legalMove(board) {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      if (
        i !== j &&
        board[i].length &&
        board[j].length < 4 &&
        (!board[j].length || board[j].at(-1) === board[i].at(-1))
      )
        return [i, j];
  throw Error("no move");
}
try {
  let d = await launch("classic");
  await click(d.querySelector(".mode-button"));
  assert.equal(d.querySelectorAll(".mode-card").length, 7);
  await click(d.querySelectorAll(".mode-card")[3]);
  assert.equal(state().mode, "mystery");
  assert.ok(d.querySelectorAll(".hidden-cat").length > 20);
  for (const el of d.querySelectorAll(".mystery-cat"))
    assert.equal(el.title, "Hidden cat");
  for (const el of d.querySelectorAll(".tube-group"))
    assert.ok(
      el.getAttribute("aria-label").includes("hidden cat") ||
        el.getAttribute("aria-label").includes("empty"),
    );
  d = await launch("precision", { spent: 88 });
  let [i, j] = legalMove(state().board);
  await click(d.querySelectorAll(".tube-group")[i]);
  await click(d.querySelectorAll(".tube-group")[j]);
  assert.ok(d.querySelector(".flying-cat"));
  assert.equal(state().spent, 89);
  await click(d.querySelectorAll(".tube-group")[i]);
  assert.equal(state().history.length, 1, "flight must lock rapid input");
  await wait(560);
  assert.equal(d.querySelector(".flying-cat"), null);
  await click(d.querySelector(".controls button"));
  assert.equal(state().spent, 89, "undo must not refund moves");
  assert.equal(state().history.length, 0);
  [i, j] = legalMove(state().board);
  await click(d.querySelectorAll(".tube-group")[i]);
  await click(d.querySelectorAll(".tube-group")[j]);
  assert.equal(state().spent, 90);
  assert.ok(d.querySelector(".loss-overlay"));
  assert.ok(d.querySelector(".controls button").disabled);
  await click(d.querySelector(".loss-overlay .primary"));
  assert.equal(state().spent, 0);
  assert.equal(d.querySelector(".loss-overlay"), null);
  d = await launch("rush", { seconds: 299 });
  await wait(1150);
  assert.ok(d.querySelector(".loss-overlay"), "countdown expires");
  const before = JSON.stringify(state().board);
  await click(d.querySelector(".tube-group"));
  assert.equal(JSON.stringify(state().board), before);
  await click(d.querySelector(".loss-overlay .primary"));
  assert.equal(state().seconds, 0);
  d = await launch("rush", { seconds: 290 });
  await click(d.querySelector(".pause-button"));
  await wait(1100);
  assert.equal(state().seconds, 290, "paused countdown stays frozen");
  console.log(
    "Mode UI checks passed: picker, mystery masking, flying animation, input lock, nonrefundable budget, loss/retry, countdown expiry and pause.",
  );
} finally {
  dom?.window.close();
}
