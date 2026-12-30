import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Android wrapper serves bundled assets without cleartext or a remote development server", () => {
  const config = JSON.parse(readFileSync("capacitor.config.json", "utf8"));
  assert.equal(config.appId, "com.threepunch.purrfect");
  assert.equal(config.webDir, "dist");
  assert.equal(config.server.androidScheme, "https");
  assert.equal(config.server.cleartext, false);
  assert.equal(config.server.url, undefined);
  assert.equal(config.android.allowMixedContent, false);
  const manifest = readFileSync(
    "android/app/src/main/AndroidManifest.xml",
    "utf8",
  );
  assert.match(manifest, /usesCleartextTraffic="false"/);
  assert.ok(
    !/android.permission.(CAMERA|RECORD_AUDIO|ACCESS_FINE_LOCATION|READ_EXTERNAL_STORAGE)/.test(
      manifest,
    ),
  );
  const versions = readFileSync("android/variables.gradle", "utf8");
  assert.match(versions, /minSdkVersion = 24/);
  assert.match(versions, /targetSdkVersion = 36/);
});
