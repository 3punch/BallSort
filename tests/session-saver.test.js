import test from "node:test";
import assert from "node:assert/strict";
import { createSessionSaver } from "../src/sessionSaver.js";

test("session saving leaves the input path free and coalesces rapid changes", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const writes = [];
  const saver = createSessionSaver((v) => writes.push(v));
  saver.schedule({ spent: 1 });
  t.mock.timers.tick(200);
  saver.schedule({ spent: 2 });
  t.mock.timers.tick(399);
  assert.deepEqual(writes, []);
  t.mock.timers.tick(1);
  assert.deepEqual(writes, [{ spent: 2 }]);
});
test("page lifecycle flush saves the latest snapshot immediately and only once", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const writes = [];
  const saver = createSessionSaver((v) => writes.push(v));
  saver.schedule({ spent: 3 });
  saver.flush();
  saver.flush();
  t.mock.timers.tick(1000);
  assert.deepEqual(writes, [{ spent: 3 }]);
  saver.schedule({ spent: 4 });
  saver.flush();
  assert.equal(writes.at(-1).spent, 4);
});
