import {
  UserRound,
  Palette,
  Music2,
  Trophy,
  Check,
  Play,
  Pause,
  ArrowUpRight,
  Volume2,
} from "lucide-react";
import Cat, { breeds } from "./Cat";
import Customize from "./Customize";
import { TRACKS } from "./soundtracks.js";
export default function UserSettings({
  tab,
  setTab,
  profile,
  setProfile,
  prefs,
  setPrefs,
  music,
  sound,
  setSound,
  records,
  onOpen,
}) {
  const completed = Object.keys(records).length,
    stars = Object.values(records).reduce((n, r) => n + r.stars, 0);
  const tabs = [
    ["profile", "You", UserRound],
    ["appearance", "Appearance", Palette],
    ["audio", "Sound", Music2],
    ["progress", "Progress", Trophy],
  ];
  return (
    <div className="user-settings">
      <div className="user-heading">
        <small>YOUR LITTLE HOME IN THE LOUNGE</small>
        <h2>User & settings</h2>
        <p>Your personality. Your soundtrack. Your way to play.</p>
      </div>
      <div
        className="user-tabs"
        role="tablist"
        aria-label="User settings sections"
      >
        {tabs.map(([id, name, Icon], i) => (
          <button
            key={id}
            id={"user-tab-" + id}
            role="tab"
            aria-selected={tab === id}
            aria-controls="user-tab-panel"
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const index =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? tabs.length - 1
                      : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) %
                        tabs.length;
                setTab(tabs[index][0]);
                document.getElementById("user-tab-" + tabs[index][0])?.focus();
              }
            }}
          >
            <Icon size={14} />
            {name}
          </button>
        ))}
      </div>
      <section
        id="user-tab-panel"
        role="tabpanel"
        aria-labelledby={"user-tab-" + tab}
      >
        {tab === "profile" ? (
          <>
            <div className="profile-card">
              <div className="profile-portrait">
                <Cat kind={profile.avatar} />
              </div>
              <div>
                <span>THE COZY CAT CLUB</span>
                <h3>{profile.name.trim() || "Cat person"}</h3>
                <p>
                  {profile.bio.trim() ||
                    "A curious mind. A soft spot for cats."}
                </p>
                <small>LOCAL PLAYER · NO ACCOUNT REQUIRED</small>
              </div>
            </div>
            <div className="profile-mini-stats">
              <span>
                <b>{completed}</b> puzzles cleared
              </span>
              <span>
                <b>{stars}</b> stars collected
              </span>
            </div>
            <label className="profile-field">
              <span>DISPLAY NAME</span>
              <input
                aria-label="Display name"
                value={profile.name}
                maxLength={32}
                placeholder="What should we call you?"
                onChange={(e) =>
                  setProfile((p) => ({ ...p, name: e.target.value }))
                }
              />
              <small>{profile.name.length}/32</small>
            </label>
            <label className="profile-field">
              <span>A LITTLE ABOUT YOU</span>
              <textarea
                aria-label="About you"
                value={profile.bio}
                maxLength={120}
                placeholder="Professional cat herder. Amateur puzzle solver."
                onChange={(e) =>
                  setProfile((p) => ({ ...p, bio: e.target.value }))
                }
              />
            </label>
            <fieldset className="profile-avatars">
              <legend>CHOOSE YOUR CAT COMPANION</legend>
              <div>
                {breeds.map((name, i) => (
                  <button
                    key={name}
                    aria-label={"Choose " + name + " avatar"}
                    aria-pressed={profile.avatar === i}
                    onClick={() => setProfile((p) => ({ ...p, avatar: i }))}
                  >
                    <Cat kind={i} />
                    {profile.avatar === i && (
                      <i>
                        <Check size={9} />
                      </i>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="settings-footnote">
              <Check size={12} /> Profile saved on this device. No signup or
              cloud sync.
            </p>
          </>
        ) : tab === "appearance" ? (
          <Customize value={prefs} onChange={setPrefs} />
        ) : tab === "audio" ? (
          <>
            <div className="audio-now">
              <div className="audio-disc">
                <Music2 size={22} />
              </div>
              <div>
                <small>
                  {music.settings.selection === "auto"
                    ? "ADAPTIVE SOUNDTRACK"
                    : "MANUAL SELECTION"}
                </small>
                <b>{TRACKS[music.trackId].name}</b>
                <span>
                  {music.error ||
                    (music.audible
                      ? "Now playing · "
                      : "Ready when you are · ") +
                      TRACKS[music.trackId].bpm +
                      " BPM"}
                </span>
              </div>
              <button
                className="music-toggle"
                aria-label={music.playing ? "Pause music" : "Play music"}
                onClick={music.toggle}
              >
                {music.playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </div>
            <label className="adaptive-switch">
              <span>
                <b>Follow the mood</b>
                <small>Switch tracks for modes, menus, wins and retries.</small>
              </span>
              <input
                type="checkbox"
                checked={music.settings.selection === "auto"}
                onChange={(e) =>
                  music.setSettings((s) => ({
                    ...s,
                    selection: e.target.checked ? "auto" : music.trackId,
                  }))
                }
              />
            </label>
            <div className="settings-volume">
              <label htmlFor="settings-music-volume">
                MUSIC VOLUME <b>{Math.round(music.settings.volume * 100)}%</b>
              </label>
              <input
                id="settings-music-volume"
                aria-label="Settings music volume"
                type="range"
                min="0"
                max="1"
                step=".01"
                value={music.settings.volume}
                onChange={(e) =>
                  music.setSettings((s) => ({
                    ...s,
                    volume: Number(e.target.value),
                  }))
                }
              />
            </div>
            <label className="adaptive-switch">
              <span>
                <b>
                  <Volume2 size={12} /> Little meows
                </b>
                <small>
                  Meows and nature chimes are separate from your music.
                </small>
              </span>
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => setSound(e.target.checked)}
              />
            </label>
            <h3 className="settings-section-label">
              THE ORIGINAL COLLECTION · {Object.keys(TRACKS).length} TRACKS
            </h3>
            <div className="track-library">
              {Object.entries(TRACKS).map(([id, t]) => (
                <button
                  key={id}
                  aria-label={"Select soundtrack " + t.name}
                  aria-pressed={music.settings.selection === id}
                  className={music.trackId === id ? "current-track" : ""}
                  onClick={() =>
                    music.setSettings((s) => ({ ...s, selection: id }))
                  }
                >
                  <span className="track-number">
                    {String(Object.keys(TRACKS).indexOf(id) + 1).padStart(
                      2,
                      "0",
                    )}
                  </span>
                  <span>
                    <b>{t.name}</b>
                    <small>
                      {t.section} · {t.bpm} BPM
                    </small>
                  </span>
                  {music.trackId === id ? (
                    <Music2 size={14} />
                  ) : (
                    <Play size={12} />
                  )}
                </button>
              ))}
            </div>
            <p className="settings-footnote">
              Original synthesized instrumentals. No streaming or downloads.
              Press play once to enable audio.
            </p>
          </>
        ) : (
          <>
            <h3 className="progress-title">Every pawstep adds up.</h3>
            <div className="profile-progress-grid">
              <span>
                <b>
                  {
                    Object.keys(records).filter((k) => k.startsWith("classic:"))
                      .length
                  }
                </b>
                of 1,000 classic levels
              </span>
              <span>
                <b>{stars}</b>stars collected
              </span>
              <span>
                <b>
                  {
                    Object.keys(records).filter((k) => k.startsWith("daily:"))
                      .length
                  }
                </b>
                daily adventures
              </span>
              <span>
                <b>{completed}</b>total unique puzzles
              </span>
            </div>
            <button className="settings-link" onClick={() => onOpen("stats")}>
              <Trophy size={18} />
              <span>
                <b>Stats & achievements</b>
                <small>Your trophy shelf and best records</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
            <button className="settings-link" onClick={() => onOpen("levels")}>
              <span className="settings-link-symbol">✦</span>
              <span>
                <b>Explore all 1,000 levels</b>
                <small>20 chapters of clever little challenges</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
            <div className="local-data-note">
              <b>A little note about your data</b>
              <p>
                Your profile, preferences and progress live in this browser.
                Clearing site data removes them. They are not synced across
                devices.
              </p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
