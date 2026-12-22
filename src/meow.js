// A short synthesized meow: a voiced pitch glide with moving vowel formants.
// No network requests or audio samples are needed during gameplay.
export function playMeow(ctx) {
  const t = ctx.currentTime;
  const voice = ctx.createOscillator();
  const envelope = ctx.createGain();
  const vibrato = ctx.createOscillator();
  const depth = ctx.createGain();
  const filters = [ctx.createBiquadFilter(), ctx.createBiquadFilter()];
  const end = t + 0.49;
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(520, t);
  voice.frequency.exponentialRampToValueAtTime(790, t + 0.085);
  voice.frequency.exponentialRampToValueAtTime(610, t + 0.22);
  voice.frequency.exponentialRampToValueAtTime(330, end);
  vibrato.frequency.value = 23;
  depth.gain.value = 7;
  vibrato.connect(depth);
  depth.connect(voice.frequency);
  envelope.gain.setValueAtTime(0, t);
  envelope.gain.linearRampToValueAtTime(0.1, t + 0.04);
  envelope.gain.linearRampToValueAtTime(0.08, t + 0.18);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  filters.forEach((filter, i) => {
    filter.type = "bandpass";
    filter.Q.value = i ? 3 : 5;
    filter.frequency.setValueAtTime(i ? 2400 : 1350, t);
    filter.frequency.exponentialRampToValueAtTime(i ? 1300 : 650, end);
    voice.connect(filter);
    filter.connect(envelope);
  });
  envelope.connect(ctx.destination);
  voice.start(t);
  vibrato.start(t);
  voice.stop(end);
  vibrato.stop(end);
  const nodes = [voice, vibrato, depth, envelope, ...filters];
  let stopped = false;
  voice.onended = () => nodes.forEach((node) => node.disconnect());
  return () => {
    if (stopped) return;
    stopped = true;
    // Stop immediately on mute, or before another meow to avoid loud overlap.
    envelope.gain.cancelScheduledValues(ctx.currentTime);
    envelope.gain.setValueAtTime(0, ctx.currentTime);
    voice.stop();
    vibrato.stop();
  };
}
