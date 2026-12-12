import test from "node:test";
import assert from "node:assert/strict";
import { cleanPrefs, DEFAULT_PREFS } from "../src/preferences.js";
import { TOTAL_LEVELS, chapterFor, chapterLevels } from "../src/catalog.js";

test("preferences validate values and preserve explicit disabled switches", () => {
  assert.deepEqual(cleanPrefs(null), DEFAULT_PREFS);
  assert.deepEqual(
    cleanPrefs({ theme: "broken", accent: "oops", glass: 999, motion: "no" }),
    DEFAULT_PREFS,
  );
  const prefs = {
    theme: "forest",
    accent: "sage",
    glass: "etched",
    motion: false,
    numbers: false,
    scenery: false,
  };
  assert.deepEqual(cleanPrefs(prefs), prefs);
});
test("chapter pagination covers all 1000 levels exactly once", () => {
  const levels = Array.from({ length: 20 }, (_, i) => chapterLevels(i)).flat();
  assert.equal(levels.length, TOTAL_LEVELS);
  assert.equal(new Set(levels).size, TOTAL_LEVELS);
  assert.equal(levels[0], 1);
  assert.equal(levels.at(-1), 1000);
  assert.equal(chapterFor(1), 0);
  assert.equal(chapterFor(50), 0);
  assert.equal(chapterFor(51), 1);
  assert.equal(chapterFor(1000), 19);
});
