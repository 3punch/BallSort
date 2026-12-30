import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

const config = JSON.parse(
  await readFile("android/app/src/main/assets/capacitor.config.json", "utf8"),
);
assert.equal(config.appId, "com.threepunch.purrfect");
assert.ok(
  !config.server?.url,
  "APK must bundle the game, not load a remote site",
);
assert.notEqual(config.server?.cleartext, true);
const root = "android/app/src/main/assets/public";
const html = await readFile(`${root}/index.html`, "utf8");
assert.match(html, /assets\/.*\.js/);
assert.ok(
  !/https?:\/\//.test(html),
  "No external scripts or fonts in entry page",
);
const files = await readdir(`${root}/assets`);
assert.ok(files.some((file) => file.endsWith(".js")));
assert.equal(files.filter((file) => file.endsWith(".webp")).length, 9);
assert.equal(files.filter((file) => file.endsWith(".woff2")).length, 2);
assert.ok(
  !files.some((file) => file.endsWith(".map")),
  "Native builds should not bundle source maps",
);
console.log(
  "Android bundle verified: local game, nine images, two fonts, no remote server or source maps.",
);
