import React, {useEffect, useRef, useState} from 'react';
import {Music2, Play, Pause} from 'lucide-react';

// Original, locally synthesized composition: no downloads or third-party audio.
function createLounge(volume) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) throw new Error('Web Audio is unavailable');
  const ctx = new Context();
  const master = ctx.createGain();
  master.gain.value = volume * .45;
  const compressor = ctx.createDynamicsCompressor();
  master.connect(compressor);
  compressor.connect(ctx.destination);
  const delay = ctx.createDelay(2), feedback = ctx.createGain(), wet = ctx.createGain();
  delay.delayTime.value = .625;
  feedback.gain.value = .25;
  wet.gain.value = .22;
  delay.connect(feedback); feedback.connect(delay); delay.connect(wet); wet.connect(master);
  const chords = [[48,55,59,62],[45,52,55,59],[41,48,52,57],[43,50,55,59]];
  const melody = [[76,79,74,71,74,79,83,79],[76,72,71,67,71,74,76,71],[69,72,76,79,76,72,69,67],[71,74,79,81,79,74,71,67]];
  const beat = 60 / 72;
  let next = ctx.currentTime + .08, step = 0;
  function note(midi, time, duration, gain, type = 'sine') {
    const osc = ctx.createOscillator(), envelope = ctx.createGain();
    osc.type = type; osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(gain, time + .035);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    osc.connect(envelope); envelope.connect(master); envelope.connect(delay);
    osc.start(time); osc.stop(time + duration + .02);
    osc.onended = () => { osc.disconnect(); envelope.disconnect(); };
  }
  function schedule() {
    while (next < ctx.currentTime + .25) {
      const bar = Math.floor(step / 8) % 4, pos = step % 8;
      if (pos === 0) {
        chords[bar].forEach(n => note(n, next, beat * 4.7, .055, 'sine'));
        note(chords[bar][0] - 12, next, beat * 3.5, .13);
      }
      note(chords[bar][[0,2,1,3][pos % 4]] + 12, next, beat * 1.3, .065, 'triangle');
      if (pos % 2 === 0 || pos === 7) note(melody[bar][pos], next + .018, beat * 2, .105);
      step++; next += beat / 2;
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 100);
  return {
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    volume: v => master.gain.setTargetAtTime(v * .45, ctx.currentTime, .12),
    dispose: () => { clearInterval(timer); void ctx.close(); },
  };
}

export default function MusicPlayer({paused}) {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(() => {
    const stored = localStorage.getItem('purr-music-volume');
    return stored === null ? .45 : Math.max(0, Math.min(1, Number(stored) || 0));
  });
  const [error, setError] = useState('');
  const engine = useRef(null);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const change = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  useEffect(() => {
    if (!engine.current) return;
    const action = playing && !paused && !hidden ? 'resume' : 'suspend';
    engine.current[action]().catch(() => {setPlaying(false); setError('Tap play to resume music.');});
  }, [playing, paused, hidden]);
  useEffect(() => () => engine.current?.dispose(), []);
  async function toggle() {
    try {
      if (!engine.current) engine.current = createLounge(volume);
      // Resume directly in the click handler to satisfy browser autoplay rules.
      if (!playing && !paused && !hidden) await engine.current.resume();
      setPlaying(p => !p); setError('');
    } catch { setError('Music is unavailable in this browser.'); setPlaying(false); }
  }
  const audible = playing && !paused && !hidden;
  return <section className={'music-player ' + (audible ? 'is-playing' : '')} aria-label="Background music">
    <div className="music-art"><Music2 size={20}/></div>
    <div className="music-info"><span>LOUNGE RADIO · ORIGINAL</span><strong>Moonlight & whiskers <span>✦</span></strong><small role="status">{error || (audible ? 'A little melody for your midnight mood' : playing ? 'Taking a little catnap…' : 'Press play. Find your cozy.')}</small></div>
    <div className="music-bars" aria-hidden="true"><i/><i/><i/><i/></div>
    <input aria-label="Music volume" title="Music volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e => {const v = Number(e.target.value); setVolume(v); localStorage.setItem('purr-music-volume',v); engine.current?.volume(v);}}/>
    <button className="music-toggle" aria-label={playing ? 'Pause music' : 'Play music'} aria-pressed={playing} onClick={toggle}>{playing ? <Pause size={17}/> : <Play size={17}/>}</button>
  </section>;
}
