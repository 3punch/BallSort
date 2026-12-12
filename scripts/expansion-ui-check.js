import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { createPuzzle } from "../src/puzzle.js";
import { moveCats } from "../src/modes.js";
const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = (ms = 90) => new Promise((r) => setTimeout(r, ms));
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
      level: 1,
      board: createPuzzle(1).board,
      seconds: 0,
      spent: 0,
      history: [],
      lifeLost: 0,
      lastAction: 0,
      ...overrides,
    }),
  );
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
function legal(board) {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      if (
        i !== j &&
        board[i].length &&
        board[j].length < 4 &&
        (!board[j].length || board[j].at(-1) === board[i].at(-1))
      )
        return [i, j];
  throw Error("no legal move");
}
try {
  let preview = await launch("classic");
  await click(preview.querySelectorAll(".mode-shortcuts button")[4]);
  assert.ok(preview.querySelector(".mode-intro"));
  assert.equal(state().mode, "classic");
  await click(preview.querySelector(".mode-intro .primary"));
  assert.equal(state().mode, "portal");
  let d = await launch("portal", { spent: 3 }),
    initial = state().board;
  const [from, to] = legal(initial),
    expected = moveCats(initial, from, to, { mode: "portal", spent: 3 });
  await click(d.querySelectorAll(".tube-group")[from]);
  await click(d.querySelectorAll(".tube-group")[to]);
  assert.deepEqual(state().board, expected.board);
  assert.ok(d.querySelector(".portal-ripple.active"));
  assert.equal(state().spent, 4);
  await wait(550);
  await click(d.querySelector(".controls button"));
  assert.deepEqual(state().board, initial);
  assert.equal(state().spent, 4);
  const buddyBoard = Array.from({ length: 8 }, (_, i) =>
    Array(4).fill(i),
  ).concat([[0, 0]]);
  buddyBoard[0] = [0, 0];
  d = await launch("buddy", { board: buddyBoard });
  assert.ok(d.querySelector(".buddy-controls"));
  await click(d.querySelectorAll(".tube-group")[0]);
  await click(d.querySelectorAll(".tube-group")[8]);
  assert.equal(state().board[8].length, 4);
  assert.equal(state().spent, 1);
  assert.equal(state().history.length, 1);
  assert.ok(d.querySelector(".flight-companion"));
  await wait(550);
  assert.ok(d.querySelector(".win-overlay"));
  d = await launch("buddy", { board: buddyBoard });
  await click(d.querySelector(".buddy-controls button"));
  await click(d.querySelectorAll(".tube-group")[0]);
  await click(d.querySelectorAll(".tube-group")[8]);
  assert.equal(state().board[8].length, 3);
  assert.equal(state().buddyAll, false);
  const saved = state();
  d = await launch("buddy", saved);
  assert.equal(
    d.querySelector(".buddy-controls button").getAttribute("aria-pressed"),
    "true",
  );
  d = await launch("lives", { seconds: 19, lifeLost: 8, lastAction: 0 });
  await wait(1100);
  assert.ok(d.querySelector(".loss-overlay"));
  assert.equal(state().lifeLost, 9);
  await click(d.querySelector(".loss-overlay .primary"));
  assert.equal(state().lifeLost, 0);
  assert.equal(state().lastAction, 0);
  d = await launch("lives", { seconds: 19, lifeLost: 2, lastAction: 0 });
  await click(d.querySelector(".pause-button"));
  await wait(1100);
  assert.equal(state().lifeLost, 2);
  assert.equal(state().seconds, 19);
  await click(d.querySelector(".pause-overlay .primary"));
  await wait(1100);
  assert.equal(state().lifeLost, 3);
  const move = legal(state().board);
  await click(d.querySelectorAll(".tube-group")[move[0]]);
  await click(d.querySelectorAll(".tube-group")[move[1]]);
  const checkpoint = state().lastAction;
  assert.ok(checkpoint >= 20);
  await wait(550);
  await click(d.querySelector(".controls button"));
  assert.equal(state().lastAction, checkpoint);
  assert.equal(state().lifeLost, 3);
  console.log(
    "Expansion UI checks passed: portal rotation/undo, group/single lift, group animation, mode restore, life expiry/retry, pause, move deadline reset and nonrefundable undo.",
  );
} finally {
  dom?.window.close();
}
