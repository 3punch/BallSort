import test from "node:test";
import assert from "node:assert/strict";
import { playMeow } from "../src/meow.js";

test("meow has a bounded duration, cleans up nodes and supports immediate mute", () => {
  const nodes = [];
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime(value) {
      (this.peaks ??= []).push(value);
    },
    cancelScheduledValues() {},
  });
  const node = () => {
    const n = {
      frequency: param(),
      gain: param(),
      Q: param(),
      stops: [],
      disconnected: false,
      connect() {},
      disconnect() {
        this.disconnected = true;
      },
      start() {},
      stop(time) {
        this.stops.push(time);
      },
    };
    nodes.push(n);
    return n;
  };
  const ctx = {
    currentTime: 10,
    destination: {},
    createOscillator: node,
    createGain: node,
    createBiquadFilter: node,
  };
  const stop = playMeow(ctx);
  const voice = nodes[0],
    vibrato = nodes[2];
  assert.deepEqual(
    nodes[1].gain.peaks,
    [0.1, 0.08],
    "meow envelope is louder but remains softly shaped",
  );
  assert.equal(voice.stops[0], 10.49);
  assert.equal(vibrato.stops[0], 10.49);
  stop();
  stop();
  assert.equal(voice.stops.length, 2, "mute is idempotent");
  assert.equal(voice.stops[1], undefined, "mute stops immediately");
  voice.onended();
  assert.ok(nodes.every((n) => n.disconnected));
});
