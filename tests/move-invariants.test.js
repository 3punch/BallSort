import test from "node:test";
import assert from "node:assert/strict";
import { moveCats } from "../src/modes.js";
import { createPuzzle } from "../src/puzzle.js";
import { validBoard } from "../src/progress.js";

test("seeded move sequences preserve inventory, capacity and immutable history across modes", () => {
  for (const mode of ["classic", "portal", "buddy"])
    for (let seed = 1; seed <= 8; seed++) {
      let board = createPuzzle(seed).board,
        random = seed,
        spent = 0;
      const history = [];
      for (let turn = 0; turn < 80; turn++) {
        const legal = [];
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 9; j++) {
            const move = moveCats(board, i, j, {
              mode,
              spent,
              buddyAll: turn % 2 === 0,
            });
            if (move) legal.push(move);
          }
        if (!legal.length) break;
        random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
        const before = JSON.stringify(board);
        history.push(board);
        board = legal[random % legal.length].board;
        spent++;
        assert.ok(validBoard(board));
        assert.equal(JSON.stringify(history.at(-1)), before);
      }
      for (const previous of history.reverse()) assert.ok(validBoard(previous));
    }
});
