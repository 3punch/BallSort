import { useEffect, useRef, useState } from "react";
import { readSaved, writeSaved } from "./progress.js";
import { cleanAudio, trackFor } from "./soundtracks.js";
import { createLounge } from "./loungeAudio.js";
export default function useLoungeMusic({
  mode,
  section,
  won,
  lost,
  paused,
  hidden,
}) {
  const [settings, setSettings] = useState(() =>
    cleanAudio(
      readSaved("purr-audio-settings", {
        volume: readSaved("purr-music-volume", 0.45),
        selection: "auto",
      }),
    ),
  );
  const [playing, setPlaying] = useState(false),
    [error, setError] = useState("");
  const engine = useRef(null),
    busy = useRef(false);
  const automatic = trackFor({ mode, section, won, lost });
  const trackId =
    settings.selection === "auto" ? automatic : settings.selection;
  useEffect(() => {
    writeSaved("purr-audio-settings", settings);
    engine.current?.volume(settings.volume);
  }, [settings]);
  useEffect(() => {
    engine.current?.setTrack(trackId);
  }, [trackId]);
  // Menus have their own soundtrack, even when opened from a paused board.
  const blocked = hidden || (paused && !section);
  useEffect(() => {
    if (!engine.current) return;
    engine.current[playing && !blocked ? "resume" : "suspend"]().catch(() => {
      setPlaying(false);
      setError("Tap play to resume music.");
    });
  }, [playing, blocked]);
  useEffect(() => () => engine.current?.dispose(), []);
  async function toggle() {
    if (busy.current) return;
    busy.current = true;
    try {
      if (!engine.current)
        engine.current = createLounge(settings.volume, trackId);
      if (!playing && !blocked) await engine.current.resume();
      else if (playing) await engine.current.suspend();
      setPlaying((p) => !p);
      setError("");
    } catch {
      setPlaying(false);
      setError("Music is unavailable in this browser.");
    } finally {
      busy.current = false;
    }
  }
  return {
    settings,
    setSettings,
    playing,
    audible: playing && !blocked,
    trackId,
    error,
    toggle,
  };
}
