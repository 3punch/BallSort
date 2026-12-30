import test from "node:test";
import assert from "node:assert/strict";
import { playBloom } from "../src/bloomAudio.js";

test("completion chords are bounded and cleanup/mute is safe and idempotent", () => {
  const nodes = [];
  const param = () => ({
    value: 0,
    values: [],
    setValueAtTime(v) {
      this.values.push(v);
    },
    linearRampToValueAtTime(v) {
      this.values.push(v);
    },
    exponentialRampToValueAtTime(v) {
      this.values.push(v);
    },
    cancelScheduledValues() {},
  });
  const node = () => {
    const n = {
      frequency: param(),
      gain: param(),
      stops: [],
      connect() {},
      disconnect() {
        this.disconnected = true;
      },
      start(t) {
        this.started = t;
      },
      stop(t) {
        this.stops.push(t);
      },
    };
    nodes.push(n);
    return n;
  };
  const stop = playBloom(
    {
      currentTime: 10,
      createOscillator: node,
      createGain: node,
      destination: {},
    },
    2,
  );
  assert.equal(nodes.length, 6);
  for (const n of nodes.filter((_, i) => i % 2 === 0)) {
    assert.ok(n.stops[0] < 10.7);
    assert.ok(n.frequency.value > 0);
    n.onended();
  }
  assert.ok(nodes.every((n) => n.disconnected));
  stop();
  stop();
  assert.ok(
    nodes.filter((_, i) => i % 2 === 0).every((n) => n.stops.length === 2),
  );
  assert.ok(
    nodes
      .filter((_, i) => i % 2 === 1)
      .every((n) => n.gain.values.at(-1) === 0),
  );
});
