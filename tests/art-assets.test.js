import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../src/assets/sanctuaries/", import.meta.url);
test("sanctuary artwork has complete responsive variants and stays within delivery budgets", async () => {
  const manifest = JSON.parse(
    await readFile(new URL("manifest.json", root), "utf8"),
  );
  assert.equal(manifest.length, 9);
  let total = 0;
  for (const theme of ["midnight", "forest", "cocoa"]) {
    for (const width of [320, 640, 960]) {
      const entry = manifest.find(
        (a) => a.theme === theme && a.width === width,
      );
      assert.ok(entry, `${theme} ${width} missing`);
      const buffer = await readFile(new URL(entry.file, root));
      const meta = await sharp(buffer).metadata();
      assert.equal(meta.format, "webp");
      assert.equal(meta.width, width);
      assert.equal(meta.height, Math.round((width * 2) / 3));
      assert.equal(meta.exif, undefined);
      assert.equal(meta.icc, undefined);
      assert.equal((await stat(new URL(entry.file, root))).size, entry.bytes);
      assert.ok(
        entry.bytes < { 320: 25_000, 640: 75_000, 960: 130_000 }[width],
        `${entry.file} exceeds budget`,
      );
      total += entry.bytes;
    }
  }
  assert.ok(total < 420_000, "complete art pack must stay under 420kB");
});
