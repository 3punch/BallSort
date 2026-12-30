import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = () => new Promise((resolve) => setTimeout(resolve, 80));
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
let dom;
try {
  dom = await launch();
  let w = dom.window,
    d = w.document;
  const click = async (element) => {
    assert.ok(element, "control exists");
    element.click();
    await wait();
  };
  assert.equal(d.querySelectorAll(".natural-cat").length, 32);
  await click(d.querySelector(".collection-launch"));
  assert.equal(d.querySelectorAll(".cat-collection>div").length, 8);
  await click(d.querySelector(".session-strip button"));
  assert.equal(
    d.querySelector('[role="dialog"] h2').textContent,
    "Your little victories.",
  );
  assert.equal(d.querySelectorAll(".achievement").length, 4);
  d.dispatchEvent(
    new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await wait();
  assert.equal(d.querySelector('[role="dialog"]'), null);
  const session = JSON.parse(
    (w.dispatchEvent(new w.Event("pagehide")),
    w.localStorage.getItem("purr-session-v2")),
  );
  let move;
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      if (
        i !== j &&
        session.board[i].length &&
        session.board[j].length < 4 &&
        (!session.board[j].length ||
          session.board[j].at(-1) === session.board[i].at(-1))
      )
        move = [i, j];
  assert.ok(move);
  const tubes = d.querySelectorAll(".tube-group");
  await click(tubes[move[0]]);
  await click(tubes[move[1]]);
  const moved = JSON.parse(
    (w.dispatchEvent(new w.Event("pagehide")),
    w.localStorage.getItem("purr-session-v2")),
  );
  assert.equal(moved.history.length, 1);
  dom.window.close();
  dom = await launch(moved);
  w = dom.window;
  d = w.document;
  assert.equal(
    JSON.parse(
      (w.dispatchEvent(new w.Event("pagehide")),
      w.localStorage.getItem("purr-session-v2")),
    ).history.length,
    1,
    "reload preserves undo history",
  );
  await click(d.querySelector(".controls button"));
  assert.equal(
    JSON.parse(
      (w.dispatchEvent(new w.Event("pagehide")),
      w.localStorage.getItem("purr-session-v2")),
    ).history.length,
    0,
  );
  await click(d.querySelector(".daily-launch"));
  await click(d.querySelector(".modal .primary"));
  assert.equal(
    JSON.parse(
      (w.dispatchEvent(new w.Event("pagehide")),
      w.localStorage.getItem("purr-session-v2")),
    ).mode,
    "daily",
  );
  assert.ok(d.querySelector(".level-name").textContent.includes("Daily"));
  await click(d.querySelector(".journey-heading button"));
  assert.equal(
    d.querySelectorAll(".level-grid button:not(:disabled)").length,
    1,
    "daily seed must not unlock classic levels",
  );
  dom.window.close();
  const board = Array.from({ length: 8 }, (_, i) => Array(4).fill(i)).concat([
    [],
  ]);
  dom = await launch({
    board,
    mode: "classic",
    level: 1,
    seconds: 100,
    history: [],
  });
  d = dom.window.document;
  assert.ok(d.querySelector(".win-overlay"));
  assert.equal(d.querySelector(".win-stars").textContent, "★★★");
  // Win records are persisted by a follow-up effect, not the overlay render.
  const deadline = Date.now() + 2000;
  while (
    !JSON.parse(dom.window.localStorage.getItem("purr-records") || "{}")[
      "classic:1"
    ] &&
    Date.now() < deadline
  )
    await wait();
  const records = JSON.parse(dom.window.localStorage.getItem("purr-records"));
  assert.equal(records["classic:1"].stars, 3);
  console.log(
    "UI checks passed: 32 cats, breed guide, stats, Escape, legal move, save/reload, undo, daily challenge, win and stars.",
  );
} finally {
  dom?.window.close();
}
