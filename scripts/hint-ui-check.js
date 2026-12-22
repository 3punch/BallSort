// DOM regression for the solver-backed hint engine, dead-end recovery and
// keyboard play, run against the production bundle like the other UI checks.
import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { createPuzzle } from "../src/puzzle.js";
import { legalMoves, moveCats, isSolved } from "../src/game/rules.js";
import { solve } from "../src/game/solver.js";

const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));
async function launch(saved) {
  const dom = new JSDOM(
    '<!doctype html><html><body><div id="root"></div></body></html>',
    {
      url: "https://game.example",
      runScripts: "outside-only",
      pretendToBeVisual: true,
    },
  );
  if (saved)
    dom.window.localStorage.setItem("purr-session-v2", JSON.stringify(saved));
  dom.window.eval(js);
  await wait();
  return dom;
}
const saved = (w) => (
  w.dispatchEvent(new w.Event("pagehide")),
  JSON.parse(w.localStorage.getItem("purr-session-v2"))
);

/** Random play from a level until the position is a proven dead end. */
function deadEnd() {
  for (let seed = 1; seed < 200; seed++) {
    let board = createPuzzle(12).board;
    const history = [];
    let r = seed;
    for (let k = 0; k < 80; k++) {
      if (solve(board).status === "stuck")
        return { board, history, spent: history.length };
      const moves = legalMoves(board);
      if (!moves.length) break;
      r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
      const [i, j] = moves[r % moves.length];
      history.push(board);
      board = moveCats(board, i, j).board;
      if (isSolved(board)) break;
    }
  }
  throw new Error("no dead end found");
}

let dom;
try {
  dom = await launch();
  let w = dom.window;
  let d = w.document;
  const hintButton = () => d.querySelector(".hint-button");

  // 1. A hint on a fresh board lifts a cat and lights a legal target.
  hintButton().click();
  await wait();
  const lit = [...d.querySelectorAll(".tube-group.hint")];
  assert.equal(lit.length, 2, "hint highlights source and target");
  assert.ok(d.querySelector(".tube-group.selected"), "hint lifts the cat");
  assert.match(d.querySelector(".toast").textContent, /glowing tube/);
  const target = [...d.querySelectorAll(".tube-group")].indexOf(
    lit.find((t) => !t.classList.contains("selected")),
  );

  // 2. Keyboard: the number key for the target completes the hinted move.
  w.dispatchEvent(
    new w.KeyboardEvent("keydown", { key: String(target + 1), bubbles: true }),
  );
  await wait();
  assert.equal(saved(w).spent, 1, "number key moved the hinted cat");
  assert.equal(d.querySelectorAll(".tube-group.hint").length, 0);

  // 3. Escape drops a lifted cat without moving.
  w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "1", bubbles: true }));
  await wait();
  if (d.querySelector(".tube-group.selected")) {
    w.dispatchEvent(
      new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await wait();
    assert.equal(d.querySelector(".tube-group.selected"), null);
  }
  assert.equal(saved(w).spent, 1);
  dom.window.close();

  // 4. A proven dead end: the hint explains how many moves to undo, and
  //    undoing that many restores a solvable board.
  const stuck = deadEnd();
  dom = await launch({
    level: 12,
    mode: "classic",
    board: stuck.board,
    history: stuck.history,
    seconds: 30,
    spent: stuck.spent,
  });
  w = dom.window;
  d = w.document;
  hintButton().click();
  await wait();
  const message = d.querySelector(".toast").textContent;
  const match = message.match(/Undo (\d+) move/);
  assert.ok(match, "dead-end hint names an undo depth: " + message);
  assert.equal(d.querySelectorAll(".tube-group.hint").length, 0);
  for (let k = 0; k < Number(match[1]); k++) {
    d.querySelector(".controls button").click();
    await wait(20);
  }
  assert.equal(solve(saved(w).board).status, "solvable");
  console.log(
    "Hint UI checks passed: solver hint, highlight, number-key moves, Escape, dead-end undo advice and recovery.",
  );
} finally {
  dom?.window.close();
}
