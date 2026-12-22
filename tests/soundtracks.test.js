import test from "node:test";
import assert from "node:assert/strict";
import { TRACKS, trackFor, cleanAudio } from "../src/soundtracks.js";
import { cleanProfile } from "../src/userProfile.js";
import { createLounge } from "../src/loungeAudio.js";

test("eleven distinct arrangements have valid musical data and section routing", () => {
  assert.equal(Object.keys(TRACKS).length, 11);
  assert.equal(
    new Set(
      Object.values(TRACKS).map((t) =>
        JSON.stringify([t.bpm, t.chords, t.melody]),
      ),
    ).size,
    11,
  );
  for (const t of Object.values(TRACKS)) {
    assert.ok(t.bpm >= 50 && t.bpm <= 120);
    assert.equal(t.chords.length, 4);
    assert.equal(t.melody.length, 4);
    assert.ok(t.melody.every((m) => m.length === 8));
    assert.ok(t.chords.flat().every((n) => n > 0 && n < 128));
  }
  for (const mode of ["daily", "rush", "precision", "mystery"])
    assert.equal(trackFor({ mode }), mode);
  assert.equal(trackFor({ mode: "classic" }), "lounge");
  assert.equal(trackFor({ mode: "rush", section: true }), "settings");
  assert.equal(trackFor({ won: true }), "victory");
  assert.equal(trackFor({ lost: true }), "rest");
});
test("audio and local user profile data are bounded and safely validated", () => {
  assert.deepEqual(cleanAudio({ selection: "__proto__", volume: NaN }), {
    selection: "auto",
    volume: 0.45,
  });
  assert.equal(cleanAudio({ volume: 2 }).volume, 1);
  assert.equal(cleanAudio({ selection: "mystery" }).selection, "mystery");
  const p = cleanProfile({
    name: "x".repeat(50),
    bio: "a".repeat(200),
    avatar: 99,
  });
  assert.equal(p.name.length, 32);
  assert.equal(p.bio.length, 120);
  assert.equal(p.avatar, 5);
});
test("soundtrack switching reuses one audio context and disposal stops resources", async (t) => {
  const originalWindow = globalThis.window;
  let instances = 0,
    ticker,
    cleared = false;
  const nodes = [];
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    setTargetAtTime(value) {
      this.target = value;
    },
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    cancelScheduledValues() {},
  });
  const node = () => {
    const n = {
      gain: param(),
      frequency: param(),
      delayTime: param(),
      connect() {},
      disconnect() {
        this.disconnected = true;
      },
      start() {},
      stop() {
        this.stopped = true;
      },
    };
    nodes.push(n);
    return n;
  };
  let ctx;
  class FakeContext {
    constructor() {
      instances++;
      ctx = this;
      this.currentTime = 0;
      this.destination = {};
    }
    createGain = node;
    createDynamicsCompressor = node;
    createDelay = node;
    createOscillator = node;
    resume() {
      this.resumed = true;
      return Promise.resolve();
    }
    suspend() {
      this.suspended = true;
      return Promise.resolve();
    }
    close() {
      this.closed = true;
      return Promise.resolve();
    }
  }
  t.mock.method(globalThis, "setInterval", (fn) => {
    ticker = fn;
    return 123;
  });
  t.mock.method(globalThis, "clearInterval", (id) => {
    if (id === 123) cleared = true;
  });
  try {
    globalThis.window = { AudioContext: FakeContext };
    const engine = createLounge(0.5, "lounge");
    assert.equal(
      nodes[0].gain.value,
      0.4,
      "initial music gain is boosted without changing the slider",
    );
    const before = nodes.length;
    engine.setTrack("rush");
    ticker();
    assert.ok(nodes.length > before);
    assert.equal(instances, 1);
    engine.volume(1);
    assert.equal(nodes[0].gain.target, 0.8);
    engine.volume(0);
    assert.equal(nodes[0].gain.target, 0, "zero volume still mutes music");
    await engine.resume();
    await engine.suspend();
    engine.dispose();
    engine.dispose();
    assert.ok(ctx.closed);
    assert.ok(cleared);
    assert.ok(nodes.filter((n) => n.stopped).length > 0);
  } finally {
    globalThis.window = originalWindow;
  }
});
