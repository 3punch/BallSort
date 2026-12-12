import React from "react";
import { Music2, Play, Pause, ListMusic } from "lucide-react";
import { TRACKS } from "./soundtracks.js";
export default function MusicPlayer({ music, onSettings }) {
  const track = TRACKS[music.trackId];
  return (
    <section
      className={"music-player " + (music.audible ? "is-playing" : "")}
      aria-label="Background music"
    >
      <div className="music-art">
        <Music2 size={20} />
      </div>
      <div className="music-info">
        <span>
          {music.settings.selection === "auto" ? "ADAPTIVE RADIO" : "YOUR MIX"}{" "}
          · {track.section.toUpperCase()}
        </span>
        <strong>
          {track.name} <span>✦</span>
        </strong>
        <small role="status">
          {music.error ||
            (music.audible
              ? `${track.bpm} BPM · original instrumental`
              : music.playing
                ? "Taking a little catnap…"
                : "Press play. Find your cozy.")}
        </small>
      </div>
      <div className="music-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <button
        className="music-library-button"
        onClick={onSettings}
        title="Soundtrack library"
        aria-label="Open soundtrack library"
      >
        <ListMusic size={16} />
      </button>
      <input
        aria-label="Music volume"
        title="Music volume"
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={music.settings.volume}
        onChange={(e) =>
          music.setSettings((s) => ({ ...s, volume: Number(e.target.value) }))
        }
      />
      <button
        className="music-toggle"
        aria-label={music.playing ? "Pause music" : "Play music"}
        aria-pressed={music.playing}
        onClick={music.toggle}
      >
        {music.playing ? <Pause size={17} /> : <Play size={17} />}
      </button>
    </section>
  );
}
