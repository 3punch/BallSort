import { TRACKS } from "./soundtracks.js";
// Original instrumental arrangements, synthesized locally without network audio.
export function createLounge(volume, trackId = "lounge") {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) throw Error("Web Audio unavailable");
  const ctx = new Context(),
    master = ctx.createGain(),
    compressor = ctx.createDynamicsCompressor();
  master.gain.value = volume * 0.8;
  master.connect(compressor);
  compressor.connect(ctx.destination);
  const delay = ctx.createDelay(2),
    feedback = ctx.createGain(),
    wet = ctx.createGain();
  feedback.gain.value = 0.2;
  wet.gain.value = 0.15;
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(master);
  let track,
    bus,
    next,
    step = 0,
    disposed = false;
  const voices = new Set(),
    retirements = new Set(),
    buses = new Set();
  function setTrack(id) {
    if (disposed) return;
    track = TRACKS[id] || TRACKS.lounge;
    const now = ctx.currentTime;
    if (bus) {
      const old = bus;
      old.gain.cancelScheduledValues(now);
      old.gain.setTargetAtTime(0, now, 0.09);
      const timer = setTimeout(() => {
        old.disconnect();
        buses.delete(old);
        retirements.delete(timer);
      }, 600);
      retirements.add(timer);
    }
    bus = ctx.createGain();
    buses.add(bus);
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(1, now + 0.3);
    bus.connect(master);
    bus.connect(delay);
    delay.delayTime.setTargetAtTime((60 / track.bpm) * 0.75, now, 0.12);
    step = 0;
    next = now + 0.06;
  }
  function note(midi, time, duration, gain, type = "sine") {
    const osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain, time + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(env);
    env.connect(bus);
    voices.add(osc);
    osc.start(time);
    osc.stop(time + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
      voices.delete(osc);
    };
  }
  function schedule() {
    if (disposed) return;
    const beat = 60 / track.bpm;
    while (next < ctx.currentTime + 0.25) {
      const bar = Math.floor(step / 8) % 4,
        pos = step % 8;
      if (pos === 0) {
        track.chords[bar].forEach((n) => note(n, next, beat * 4.3, 0.045));
        note(track.chords[bar][0] - 12, next, beat * 3.3, 0.1);
      }
      note(
        track.chords[bar][[0, 2, 1, 3][pos % 4]] + 12,
        next,
        beat * 1.3,
        0.05,
        track.wave,
      );
      if (pos % track.density === 0 || pos === 7)
        note(track.melody[bar][pos], next + 0.018, beat * 1.8, 0.09);
      step++;
      next += beat / 2;
    }
  }
  setTrack(trackId);
  schedule();
  const timer = setInterval(schedule, 100);
  return {
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    volume: (v) => master.gain.setTargetAtTime(v * 0.8, ctx.currentTime, 0.12),
    setTrack,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      clearInterval(timer);
      retirements.forEach(clearTimeout);
      voices.forEach((o) => {
        try {
          o.stop();
        } catch {
          /* already stopped */
        }
      });
      buses.forEach((b) => b.disconnect());
      void ctx.close().catch(() => {});
    },
  };
}
