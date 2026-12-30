import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";

const sources = {
  midnight: "moonlit-sanctuary",
  forest: "forest-sanctuary",
  cocoa: "cocoa-sanctuary",
};
const output = new URL("../src/assets/sanctuaries/", import.meta.url);
await mkdir(output, { recursive: true });
const manifest = [];
for (const [theme, source] of Object.entries(sources)) {
  for (const width of [320, 640, 960]) {
    const file = `${theme}-${width}.webp`;
    const info = await sharp(
      fileURLToPath(new URL(`../art-source/${source}.png`, import.meta.url)),
    )
      .rotate()
      .resize(width, Math.round((width * 2) / 3), { fit: "cover" })
      .webp({ quality: 78, effort: 6 })
      .toFile(fileURLToPath(new URL(file, output)));
    manifest.push({
      theme,
      file,
      width: info.width,
      height: info.height,
      bytes: info.size,
    });
  }
}
await writeFile(
  new URL("manifest.json", output),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.table(manifest);
