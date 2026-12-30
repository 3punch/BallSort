// A bounded, locally synthesized completion chord. Shares the move-effect
// context and mute lifecycle; no samples, network or persistent audio nodes.
export function playBloom(ctx, kind = 0) {
  const roots = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const nodes = [];
  for (const [index, ratio] of [1, 1.25, 1.5].entries()) {
    const voice = ctx.createOscillator(),
      envelope = ctx.createGain();
    const start = ctx.currentTime + index * 0.055,
      end = start + 0.55;
    voice.type = "sine";
    voice.frequency.value = roots[kind] || roots[0];
    voice.frequency.value *= ratio;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.045, start + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    voice.connect(envelope);
    envelope.connect(ctx.destination);
    voice.start(start);
    voice.stop(end + 0.02);
    voice.onended = () => {
      voice.disconnect();
      envelope.disconnect();
    };
    nodes.push({ voice, envelope });
  }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    for (const { voice, envelope } of nodes) {
      envelope.gain.cancelScheduledValues(ctx.currentTime);
      envelope.gain.setValueAtTime(0, ctx.currentTime);
      try {
        voice.stop();
      } catch {
        /* May already have ended. */
      }
    }
  };
}
