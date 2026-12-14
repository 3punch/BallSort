import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Undo2,
  RotateCcw,
  Lightbulb,
  Volume2,
  VolumeX,
  Check,
  Play,
  Pause,
  ChevronRight,
  Lock,
  X,
  Sparkles,
  Grid2X2,
  Trophy,
  SlidersHorizontal,
  Heart,
  Leaf,
  CircleHelp,
  Gamepad2,
  UserRound,
} from "lucide-react";
import "./fonts.css";
import "./style.css";
import MusicPlayer from "./MusicPlayer";
import UserSettings from "./UserSettings";
import useLoungeMusic from "./useLoungeMusic";
import { cleanProfile } from "./userProfile";

import ModePicker from "./ModePicker";
import LoungeScene from "./LoungeScene";
import "./atelier.css";
import "./customize.css";
import "./user-settings.css";
import "./expansion.css";
import "./mobile.css";
import Customize from "./Customize";
import LevelBrowser from "./LevelBrowser";
import { cleanPrefs, ACCENTS } from "./preferences";
import { TOTAL_LEVELS } from "./catalog";
import { MODES, hasLost, modeRecordKey, moveCats, lifeClock } from "./modes";
import { createPuzzle } from "./puzzle";
import { createSessionSaver } from "./sessionSaver";
import { playMeow } from "./meow";
import Cat, { breeds } from "./Cat";
import {
  readSaved,
  writeSaved,
  validSession,
  today,
  dailySeed,
  recordWin,
  starsFor,
  cleanRecords,
} from "./progress";
const savedCandidate = readSaved("purr-session-v2", null);
const saved = validSession(savedCandidate) ? savedCandidate : null;
const colors = [
  "coral",
  "blue",
  "gold",
  "mint",
  "purple",
  "pink",
  "peach",
  "ice",
];
function puzzle(level) {
  return createPuzzle(level).board;
}
const isDone = (a) =>
  a.every((t) => !t.length || (t.length === 4 && t.every((v) => v === t[0])));
function App() {
  const sessionSaver = useRef(null);
  if (!sessionSaver.current)
    sessionSaver.current = createSessionSaver((value) =>
      writeSaved("purr-session-v2", value),
    );
  useEffect(() => {
    const flush = () => sessionSaver.current.flush();
    const onVisibility = () => {
      if (document.hidden) flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const [profile, setProfile] = useState(() =>
    cleanProfile(readSaved("purr-profile", null)),
  );
  const [userTab, setUserTab] = useState("profile");
  function openUser(tab = "profile") {
    setUserTab(tab);
    setModal("user");
  }
  const [prefs, setPrefs] = useState(() =>
    cleanPrefs(readSaved("purr-preferences", null)),
  );
  const [level, setLevel] = useState(
    () =>
      saved?.level ||
      Math.max(
        1,
        Math.min(
          TOTAL_LEVELS,
          Math.floor(Number(readSaved("purr-level", 1))) || 1,
        ),
      ),
  );
  const [tubes, setTubes] = useState(() => saved?.board || puzzle(level));
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState(() => saved?.history || []);
  const [spent, setSpent] = useState(
    () => saved?.spent ?? saved?.history.length ?? 0,
  );
  const [lifeLost, setLifeLost] = useState(() => saved?.lifeLost || 0);
  const [lastAction, setLastAction] = useState(() => saved?.lastAction || 0);
  const [buddyAll, setBuddyAll] = useState(() => saved?.buddyAll ?? true);
  const [portalPulse, setPortalPulse] = useState(0);
  const [flight, setFlight] = useState(null);
  const [rejected, setRejected] = useState(null);
  const flightTimer = useRef(null);
  const rejectTimer = useRef(null);
  const [seconds, setSeconds] = useState(() => saved?.seconds || 0);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(() => readSaved("purr-effects", true));
  const [modal, setModal] = useState(null);
  const [hint, setHint] = useState([]);
  const [toast, setToast] = useState("");
  const [best, setBest] = useState(() =>
    Math.min(TOTAL_LEVELS, Math.max(0, Number(readSaved("purr-best", 0)) || 0)),
  );
  const [mode, setMode] = useState(saved?.mode || "classic");
  const [records, setRecords] = useState(() =>
    cleanRecords(readSaved("purr-records", {})),
  );
  const [challengeDate, setChallengeDate] = useState(saved?.date || today());
  const [hidden, setHidden] = useState(document.hidden);
  const [collection, setCollection] = useState(false);
  const [modeChoice, setModeChoice] = useState("classic");
  const won = isDone(tubes);
  const life = lifeClock(seconds, lastAction, lifeLost);
  const lost = hasLost(mode, seconds, spent, won, life.used);
  useEffect(() => {
    if (mode === "lives" && !won && life.used > lifeLost) {
      setLifeLost(life.used);
      setLastAction(life.checkpoint);
      setToast(
        life.used < 9
          ? "A life slipped away. Take a breath — keep going!"
          : "All nine lives used. Try a fresh route.",
      );
    }
  }, [seconds, mode, lastAction, lifeLost]);
  const music = useLoungeMusic({
    mode,
    section: !!modal,
    won,
    lost,
    paused,
    hidden,
  });
  useEffect(() => {
    writeSaved("purr-profile", profile);
  }, [profile]);
  const remaining = Math.max(0, 300 - seconds);
  const displayTime =
    mode === "rush" ? remaining : mode === "lives" ? life.remaining : seconds;
  const journeyLevel =
    mode !== "classic" ? Math.min(TOTAL_LEVELS, Math.max(1, best + 1)) : level;
  useEffect(() => {
    const bar = document.querySelector(".mode-shortcuts"),
      active = bar?.querySelector("button.active");
    if (bar && active)
      bar.scrollTo?.({
        left: Math.max(
          0,
          active.offsetLeft -
            bar.offsetLeft -
            (bar.clientWidth - active.clientWidth) / 2,
        ),
        behavior:
          prefs.motion &&
          !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
            ? "smooth"
            : "instant",
      });
  }, [mode]);
  const audio = useRef(null);
  const stopMeow = useRef(null);
  useEffect(() => {
    writeSaved("purr-preferences", prefs);
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.accent = prefs.accent;
    root.dataset.glass = prefs.glass;
    root.dataset.motion = prefs.motion ? "full" : "calm";
    root.dataset.numbers = prefs.numbers ? "on" : "off";
    root.dataset.scenery = prefs.scenery ? "on" : "off";
    root.style.setProperty(
      "--user-accent",
      ACCENTS.find((a) => a.id === prefs.accent).color,
    );
  }, [prefs]);
  useEffect(() => {
    if (paused || won || lost || modal || hidden) return;
    let t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [paused, won, lost, modal, hidden]);
  useEffect(() => {
    if (!won) return;
    if (mode === "classic" && level > best) {
      setBest(level);
      writeSaved("purr-best", level);
    }
    setRecords((r) =>
      recordWin(r, modeRecordKey(mode, level, challengeDate), spent, seconds),
    );
  }, [won]);
  useEffect(() => {
    sessionSaver.current.schedule({
      level,
      mode,
      date: challengeDate,
      board: tubes,
      history,
      seconds,
      spent,
      lifeLost,
      lastAction,
      buddyAll,
    });
  }, [
    level,
    mode,
    tubes,
    history,
    seconds,
    challengeDate,
    spent,
    lifeLost,
    lastAction,
    buddyAll,
  ]);
  useEffect(() => {
    writeSaved("purr-records", records);
  }, [records]);
  useEffect(() => {
    writeSaved("purr-effects", sound);
  }, [sound]);
  useEffect(() => {
    const listener = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  }, []);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = document.querySelector('[role="dialog"]');
    const getButtons = () => [
      ...dialog.querySelectorAll("button:not(:disabled),input,a[href]"),
    ];
    getButtons()[0]?.focus();
    const listener = (e) => {
      if (e.key === "Escape") setModal(null);
      if (e.key === "Tab") {
        const buttons = getButtons(),
          first = buttons[0],
          last = buttons.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [modal]);
  useEffect(() => {
    if (!toast) return;
    let t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(
    () => () => {
      clearTimeout(flightTimer.current);
      clearTimeout(rejectTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (!sound) stopMeow.current?.();
  }, [sound]);
  useEffect(
    () => () => {
      stopMeow.current?.();
      if (audio.current) void audio.current.close().catch(() => {});
    },
    [],
  );
  const meow = () => {
    if (!sound) return;
    try {
      const ctx =
        audio.current ||
        (audio.current = new (
          window.AudioContext || window.webkitAudioContext
        )());
      stopMeow.current?.();
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      stopMeow.current = playMeow(ctx);
    } catch {}
  };
  function start(n, nextMode = "classic", date = today()) {
    clearTimeout(flightTimer.current);
    clearTimeout(rejectTimer.current);
    setFlight(null);
    setRejected(null);
    setSpent(0);
    setLifeLost(0);
    setLastAction(0);
    setPortalPulse(0);
    n = Math.max(
      1,
      Math.min(nextMode === "daily" ? 10000 : TOTAL_LEVELS, Math.floor(n)),
    );
    setChallengeDate(date);
    setMode(nextMode);
    setLevel(n);
    if (nextMode === "classic") writeSaved("purr-level", n);
    setTubes(puzzle(n));
    setHistory([]);
    setSelected(null);
    setSeconds(0);
    setPaused(false);
    setModal(null);
    setHint([]);
  }
  function choose(i) {
    if (paused || won || lost || flight || modal || hidden) return;
    setHint([]);
    if (selected === null) {
      if (tubes[i].length) setSelected(i);
      return;
    }
    if (selected === i) {
      setSelected(null);
      return;
    }
    const from = tubes[selected];
    const result = moveCats(tubes, selected, i, { mode, buddyAll, spent });
    if (result) {
      const landing = result.landing;

      const source = document
        .querySelectorAll(".tube-group")
        [selected]?.querySelector(".ball:last-of-type");
      const target = document
        .querySelectorAll(".tube-group")
        [landing]?.querySelector(".tube");
      if (
        source &&
        target &&
        prefs.motion &&
        !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        const a = source.getBoundingClientRect(),
          b = target.getBoundingClientRect();
        const computed = getComputedStyle(target);
        const step = parseFloat(computed.getPropertyValue("--ball-step")) || 45;
        const seat =
          parseFloat(computed.getPropertyValue("--ball-bottom")) || 10;
        setFlight({
          cat: from.at(-1),
          to: landing,
          count: result.count,
          x: a.left,
          y: a.top,
          dx: b.left + (b.width - a.width) / 2 - a.left,
          dy:
            b.bottom -
            seat -
            (result.board[landing].length - 1) * step -
            a.height -
            a.top,
          size: a.width,
        });
        clearTimeout(flightTimer.current);
        flightTimer.current = setTimeout(() => setFlight(null), 380);
      }
      setSpent((n) => n + 1);
      setHistory([...history, tubes.map((t) => [...t])]);
      setTubes(result.board);
      if (mode === "lives") {
        setLifeLost(life.used);
        setLastAction(seconds);
      }
      if (result.shuffled) {
        setPortalPulse((n) => n + 1);
        setToast("Portal party! The tubes moved three places.");
      }
      setSelected(null);
      meow();
    } else {
      setRejected(i);
      clearTimeout(rejectTimer.current);
      rejectTimer.current = setTimeout(() => setRejected(null), 400);
      setSelected(tubes[i].length ? i : null);
      setToast("Match the top color, or use an empty tube.");
    }
  }
  function undo() {
    if (!history.length || paused || lost || flight || modal) return;
    setTubes(history.at(-1));
    setHistory(history.slice(0, -1));
    setSelected(null);
    setHint([]);
  }
  useEffect(() => {
    const onKey = (e) => {
      if (
        e.key.toLowerCase() === "z" &&
        !modal &&
        !paused &&
        !["INPUT", "TEXTAREA"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history, modal, paused, lost, flight]);
  function showHint() {
    if (paused || won || lost || flight) return;
    for (let i = 0; i < tubes.length; i++)
      for (let j = 0; j < tubes.length; j++)
        if (
          i !== j &&
          tubes[i].length &&
          tubes[j].length < 4 &&
          (!tubes[j].length || tubes[j].at(-1) === tubes[i].at(-1)) &&
          !(tubes[i].every((x) => x === tubes[i][0]) && !tubes[j].length)
        ) {
          setHint([i, j]);
          setSelected(i);
          setToast("Move the lifted cat to the glowing tube.");
          return;
        }
    setToast("Try undoing your last move to find a new path.");
  }
  return (
    <div className={"app mode-" + mode}>
      {flight && (
        <div
          className="flying-cat"
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            clearTimeout(flightTimer.current);
            setFlight(null);
          }}
          aria-hidden="true"
          style={{
            left: flight.x,
            top: flight.y,
            width: flight.size,
            height: flight.size,
            "--dx": flight.dx + "px",
            "--dy": flight.dy + "px",
          }}
        >
          {Array.from({ length: (flight.count || 1) - 1 }, (_, i) => (
            <div
              key={i}
              className="flight-companion"
              style={{ "--buddy": i + 1 }}
            >
              <Cat kind={flight.cat} />
            </div>
          ))}
          <Cat kind={flight.cat} />
          <span>{flight.count > 1 ? "×" + flight.count : "✦"}</span>
        </div>
      )}
      <aside className="sidebar" inert={!!modal}>
        <a className="brand" href="#" onClick={(e) => e.preventDefault()}>
          <div className="brand-icon">✦</div>purrfect<span>®</span>
        </a>
        <div className="sidebar-content">
          <p className="nav-label">THE COZY CAT CLUB</p>
          <button className="nav-item active" onClick={() => setModal(null)}>
            <Grid2X2 size={19} /> Let's purr <span className="nav-dot" />
          </button>
          <button className="nav-item" onClick={() => setModal("stats")}>
            <Trophy size={19} /> Stats & achievements <ChevronRight size={16} />
          </button>
          <button className="nav-item" onClick={() => setModal("how")}>
            <CircleHelp size={19} /> How to play <ChevronRight size={16} />
          </button>
          <button
            className="nav-item"
            onClick={() => setCollection(!collection)}
          >
            <Heart size={19} /> Meet the cats <ChevronRight size={16} />
          </button>
          <button className="nav-item" onClick={() => openUser("profile")}>
            <SlidersHorizontal size={19} /> User & settings{" "}
            <ChevronRight size={16} />
          </button>
          <div className="daily-card">
            <div className="daily-top">
              <span className="tiny-spark">✧</span>
              <span>OFFICIAL CAT PERSON</span>
            </div>
            <h3>
              Big brain.
              <br />
              Tiny paws.
            </h3>
            <p>
              A cozy place for
              <br />a clever little mind.
            </p>
            <div className="cat-mascot">
              <i />
              <div className="mascot-eyes">⌒ ⌒</div>
              <div className="mascot-mouth">ω</div>
              <span>✦</span>
            </div>
          </div>
        </div>
        <div className="sidebar-bottom">
          <div className="status">
            <span /> A little better, every day.
          </div>
          <span className="made">
            Made for your peace of mind <Heart size={12} />
          </span>
        </div>
      </aside>
      <main inert={!!modal}>
        <header>
          <div className="mobile-brand" aria-hidden="true">
            <span>✦</span> purrfect
          </div>
          <div className="breadcrumb">
            The cat lounge <ChevronRight size={14} />
            <span>Night lounge</span>
          </div>
          <div className="header-actions">
            <button
              className="icon-button customize-button"
              aria-label="Customize game"
              title="Customize your lounge"
              onClick={() => openUser("appearance")}
            >
              <SlidersHorizontal size={17} />
            </button>
            <span className="online-dot" /> Stay curious{" "}
            <button
              className="icon-button"
              aria-label={sound ? "Mute meow effects" : "Enable meow effects"}
              aria-pressed={sound}
              title={sound ? "Mute meow effects" : "Enable meow effects"}
              onClick={() => setSound(!sound)}
            >
              {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button
              className="avatar"
              onClick={() => openUser("profile")}
              title="Your profile & settings"
              aria-label="Open user settings"
            >
              <Cat kind={profile.avatar} />
              <span />
            </button>
          </div>
        </header>
        <section className="content">
          <div className="title-row lounge-hero">
            <div>
              <div className="eyebrow">
                <span /> YOUR COZY CORNER OF THE INTERNET
              </div>
              <h1>
                A little mischief.
                <br />A lot of <em>purr.</em>
              </h1>
              <p className="subtitle">
                Clever puzzles. Curious cats. A moment just for you.
              </p>
            </div>
            <div className="hero-bottom">
              <button className="mode-button" onClick={() => setModal("modes")}>
                <Grid2X2 size={14} />
                {MODES[mode]?.name || "Daily challenge"}
                <ChevronRight size={13} />
              </button>
              <span className="hero-note">Headphones on. World off.</span>
            </div>
            <LoungeScene />
            <span className="hero-edition">
              THE MIDNIGHT COLLECTION · VOL. 01
            </span>
          </div>
          <div className="section-heading">
            <div>
              <span>01 /</span>
              <h2>Choose your mood</h2>
            </div>
            <span>A different kind of challenge.</span>
          </div>
          <div className="mode-shortcuts" aria-label="Game modes">
            {Object.entries(MODES).map(([key, m]) => (
              <button
                key={key}
                aria-pressed={mode === key}
                title={m.description}
                className={mode === key ? "active" : ""}
                style={{ "--mode-accent": m.accent }}
                onClick={() => {
                  setModeChoice(key);
                  setModal("mode-info");
                }}
              >
                <span>{m.icon}</span>
                <span className="mode-tab-copy">
                  <b>{m.name}</b>
                  <small>
                    {
                      {
                        classic: "Find your flow",
                        rush: "Race the clock",
                        precision: "Make every move count",
                        mystery: "A little hide & seek",
                        portal: "Follow the moving room",
                        buddy: "Friends travel together",
                        lives: "Every second has a heartbeat",
                      }[key]
                    }
                  </small>
                </span>
                {mode === key && <i />}
              </button>
            ))}
          </div>
          <div className="feature-row">
            <button
              className={"daily-launch " + (mode === "daily" ? "chosen" : "")}
              onClick={() =>
                mode === "daily" && challengeDate === today()
                  ? setToast("You are playing today’s challenge.")
                  : setModal("daily")
              }
            >
              <span className="feature-icon">
                ☾<i>✦</i>
              </span>
              <span>
                <small className="daily-eyebrow">
                  A FRESH LITTLE ADVENTURE
                </small>
                <b>
                  Daily night prowl <span className="daily-new">DAILY</span>
                </b>
                <small>
                  {records["daily:" + today()]
                    ? "Completed today · come back tomorrow"
                    : "One puzzle. A fresh challenge every day."}
                </small>
              </span>
              <ArrowUpRight size={18} />
            </button>
            <button
              className="collection-launch"
              aria-label="Meet the eight cats"
              onClick={() => setCollection(!collection)}
              aria-expanded={collection}
            >
              <Heart size={17} />
              <span>
                <b>The little cat club</b>
                <small>8 unique coats. Endless personality.</small>
              </span>
              <ChevronRight size={16} />
            </button>
          </div>
          {collection && (
            <section className="cat-collection" aria-label="Cat breed guide">
              {breeds.map((name, i) => (
                <div key={name}>
                  <Cat kind={i} />
                  <b>{name}</b>
                  <span>
                    {
                      [
                        "Solid black",
                        "Solid white",
                        "Orange stripes",
                        "Gray stripes",
                        "Dark face mask",
                        "White face blaze",
                        "One black eye patch",
                        "Orange & black patches",
                      ][i]
                    }
                  </span>
                </div>
              ))}
            </section>
          )}
          <div className="section-heading play-heading">
            <div>
              <span>02 /</span>
              <h2>The sorting lounge</h2>
            </div>
            <span>One pawstep at a time.</span>
          </div>
          <div className="session-strip">
            <span>
              <span className="save-dot" /> Progress saved on this device
            </span>
            <button onClick={() => setModal("stats")}>
              Your stats <ArrowUpRight size={12} />
            </button>
          </div>
          <section className={"game-panel " + (lost ? "has-lost" : "")}>
            {mode !== "classic" && mode !== "daily" && (
              <div
                className={
                  "mode-banner " +
                  (mode === "rush" && remaining <= 30 ? "urgent" : "")
                }
              >
                <span>
                  {MODES[mode].icon} {MODES[mode].name}
                </span>
                <b>
                  {mode === "rush"
                    ? "Beat the 5-minute clock"
                    : mode === "precision"
                      ? 90 - spent + " moves remaining · undo does not refund"
                      : mode === "portal"
                        ? 4 -
                          (spent % 4) +
                          " moves until the next portal rotation"
                        : mode === "buddy"
                          ? "Lift matching friends together — or choose a single cat"
                          : mode === "lives"
                            ? 9 -
                              life.used +
                              " lives · a successful move resets the 20-second clock"
                            : "Only top cats are revealed · remember what you see"}
                </b>
                <button onClick={() => setModal("modes")}>
                  Switch mode <ArrowUpRight size={12} />
                </button>
              </div>
            )}
            {mode === "lives" && (
              <div
                className={
                  "life-meter " + (life.remaining <= 5 ? "heart-racing" : "")
                }
                aria-label={9 - life.used + " lives remaining"}
              >
                <div>
                  {Array.from({ length: 9 }, (_, i) => (
                    <span
                      key={i}
                      className={i >= 9 - life.used ? "empty-heart" : ""}
                      aria-hidden="true"
                    >
                      ♥
                    </span>
                  ))}
                </div>
                <span>{life.remaining}s to make your next move</span>
                <i>
                  <em style={{ width: (life.remaining / 20) * 100 + "%" }} />
                </i>
              </div>
            )}
            {mode === "buddy" && (
              <div className="buddy-controls">
                <span>Choose your lift</span>
                <div role="group" aria-label="Lift size">
                  <button
                    aria-pressed={!buddyAll}
                    disabled={!!flight}
                    onClick={() => setBuddyAll(false)}
                  >
                    Single lift ×1
                  </button>
                  <button
                    aria-pressed={buddyAll}
                    disabled={!!flight}
                    onClick={() => setBuddyAll(true)}
                  >
                    Buddy lift ×ALL
                  </button>
                </div>
              </div>
            )}
            <div className="game-top">
              <div className="level-tag">
                <span className="level-icon">
                  <Sparkles size={20} />
                </span>
                <div>
                  <span className="small-label">PAWS UP FOR A CHALLENGE</span>
                  <div className="level-name">
                    {mode === "daily"
                      ? "Daily · " + challengeDate
                      : "Level " + String(level).padStart(2, "0")}{" "}
                    <span>
                      {level < 4
                        ? "Expert · 8 colors"
                        : level < 10
                          ? "Cat mastermind"
                          : "Nine lives expert"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="stats">
                <div>
                  <span>{mode === "precision" ? "LEFT" : "MOVES"}</span>
                  <b>
                    {String(
                      mode === "precision" ? Math.max(0, 90 - spent) : spent,
                    ).padStart(2, "0")}
                  </b>
                </div>
                <i />
                <div>
                  <span>
                    {mode === "rush"
                      ? "TIME LEFT"
                      : mode === "lives"
                        ? "NEXT MOVE"
                        : "TIME"}
                  </span>
                  <b>
                    {String(Math.floor(displayTime / 60)).padStart(2, "0")}
                    <em>:</em>
                    {String(displayTime % 60).padStart(2, "0")}
                  </b>
                </div>
                <button
                  className="pause-button"
                  title={paused ? "Resume" : "Pause"}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <Play size={17} /> : <Pause size={17} />}
                </button>
              </div>
            </div>
            <div className={"board " + (paused ? "is-paused" : "")}>
              <div
                key={portalPulse}
                className={"portal-ripple " + (portalPulse ? "active" : "")}
                aria-hidden="true"
              />
              <div className="ambient-particles" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} style={{ "--p": i }}>
                    {mode === "mystery"
                      ? "☾"
                      : mode === "rush"
                        ? "ϟ"
                        : mode === "portal"
                          ? "◉"
                          : mode === "lives"
                            ? "♡"
                            : mode === "buddy"
                              ? "♧"
                              : "✧"}
                  </span>
                ))}
              </div>
              <div className="board-grain" />
              <div className="stage-orbit" aria-hidden="true" />
              <div className="stage-label" aria-hidden="true">
                ✧ KEEP IT COZY ✧
              </div>
              <div className="board-caption">
                <span>✦</span> A PLACE FOR EVERY LITTLE PAW <span>✦</span>
              </div>
              <span className="board-star star1">✦</span>
              <span className="board-star star2">✧</span>
              <div
                key={mode + ":" + level + ":" + portalPulse}
                className={"tubes count-" + tubes.length}
              >
                {tubes.map((tube, i) => (
                  <button
                    aria-label={`Tube ${i + 1}, bottom to top: ${tube.map((c, j) => (mode === "mystery" && j < tube.length - 1 ? "hidden cat" : breeds[c])).join(", ") || "empty"}${selected === i ? ", selected" : ""}`}
                    key={i}
                    style={{ "--tube-index": i }}
                    onClick={() => choose(i)}
                    className={
                      "tube-group " +
                      (rejected === i ? "rejected " : "") +
                      (selected === i ? "selected " : "") +
                      (hint.includes(i) ? "hint " : "") +
                      (tube.length === 4 && tube.every((c) => c === tube[0])
                        ? "complete"
                        : "")
                    }
                  >
                    <div className="tube">
                      <div className="tube-shine" />
                      {tube.map((c, j) => (
                        <span
                          key={j}
                          title={
                            mode === "mystery" && j < tube.length - 1
                              ? "Hidden cat"
                              : breeds[c]
                          }
                          className={
                            "ball natural-cat " +
                            colors[c] +
                            (mode === "mystery" && j < tube.length - 1
                              ? " mystery-cat"
                              : "") +
                            (flight?.to === i &&
                            j >= tube.length - (flight.count || 1)
                              ? " landing-cat"
                              : "")
                          }
                          style={{ "--slot": j }}
                        >
                          {mode === "mystery" && j < tube.length - 1 ? (
                            <span className="hidden-cat">
                              ?<i>✧</i>
                            </span>
                          ) : (
                            <Cat kind={c} />
                          )}
                        </span>
                      ))}
                      <div className="tube-rim" />
                    </div>
                    <span className="tube-number">
                      {tube.length === 4 && tube.every((c) => c === tube[0]) ? (
                        <Check size={13} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                  </button>
                ))}
              </div>
              {lost && (
                <div className="loss-overlay" role="status">
                  <span className="loss-symbol">
                    {mode === "rush" ? "◷" : mode === "lives" ? "♡" : "◎"}
                  </span>
                  <h2>
                    {mode === "rush"
                      ? "Time for another life."
                      : mode === "lives"
                        ? "Nine lives. One more try?"
                        : "Every pawstep counted."}
                  </h2>
                  <p>
                    {mode === "rush"
                      ? "The clock ran out. Your next try could be the one."
                      : mode === "lives"
                        ? "Your hearts ran out. Keep the next move in mind and try again."
                        : "All 90 moves used. Try a different route."}
                  </p>
                  <button
                    className="primary"
                    onClick={() => start(level, mode, challengeDate)}
                  >
                    Try again <RotateCcw size={16} />
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setModal("modes")}
                  >
                    Explore other modes
                  </button>
                </div>
              )}
              {paused && !lost && (
                <div className="pause-overlay">
                  <span>
                    <Pause size={26} />
                  </span>
                  <h2>A little breather.</h2>
                  <p>Your colors can wait.</p>
                  <button className="primary" onClick={() => setPaused(false)}>
                    <Play size={16} /> Keep playing
                  </button>
                </div>
              )}
              {won && !flight && (
                <div className="win-overlay">
                  <div className="confetti" aria-hidden="true">
                    {Array.from({ length: 18 }, (_, i) => (
                      <i key={i} style={{ "--i": i }} />
                    ))}
                  </div>
                  <div className="win-stars">
                    {"★".repeat(starsFor(spent))}
                    {"☆".repeat(3 - starsFor(spent))}
                  </div>
                  <h2>Absolutely purrfect!</h2>
                  <p>
                    {spent} moves · {Math.floor(seconds / 60)}m {seconds % 60}s
                    ·{" "}
                    {mode === "daily"
                      ? "Daily challenge complete!"
                      : mode === "portal"
                        ? "You outsmarted a shifting room!"
                        : mode === "buddy"
                          ? "Better together. Beautifully sorted."
                          : mode === "lives"
                            ? 9 - life.used + " hearts brought home."
                            : "A new little victory."}
                  </p>
                  <button
                    className="primary"
                    onClick={() =>
                      start(
                        mode === "daily"
                          ? Math.min(TOTAL_LEVELS, Math.max(1, best + 1))
                          : level >= TOTAL_LEVELS
                            ? 1
                            : level + 1,
                        mode === "daily" ? "classic" : mode,
                      )
                    }
                  >
                    {mode === "daily"
                      ? "Back to classic"
                      : level >= TOTAL_LEVELS
                        ? "You did it! Play again"
                        : "On to level " + (level + 1)}{" "}
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </div>
            <div className="game-bottom">
              <div className="instruction">
                <span className="instruction-icon">
                  <Lightbulb size={16} />
                </span>
                <p>
                  {selected !== null
                    ? "Now choose a matching color or an empty tube."
                    : "Tap a tube to pick a cat, then tap another to move it."}
                </p>
              </div>
              <span className="capacity">SAME COLOR. SAME CAT-TITUDE.</span>
            </div>
          </section>
          <div className="controls">
            <button
              onClick={undo}
              disabled={!history.length || paused || lost || !!flight}
            >
              <span>
                <Undo2 size={20} />
              </span>
              Undo <kbd>Z</kbd>
            </button>
            <button onClick={() => setModal("restart")}>
              <span>
                <RotateCcw size={19} />
              </span>
              Restart
            </button>
            <div className="control-separator" />
            <button
              className="hint-button"
              onClick={showHint}
              disabled={paused || won || lost || !!flight}
            >
              <span>
                <Lightbulb size={20} />
              </span>
              A little hint <span className="hint-badge">FREE</span>
            </button>
          </div>
          <MusicPlayer music={music} onSettings={() => openUser("audio")} />
          <div className="journey">
            <div className="journey-heading">
              <span>
                <span className="journey-dot" /> YOUR PAWGRESS
              </span>
              <button onClick={() => setModal("levels")}>
                All 1,000 levels <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="journey-track">
              {Array.from(
                { length: 7 },
                (_, i) =>
                  Math.min(TOTAL_LEVELS - 6, Math.max(1, journeyLevel - 2)) + i,
              ).map((n) => (
                <React.Fragment key={n}>
                  <button
                    aria-label={`Level ${n}${n > Math.max(best + 1, journeyLevel) ? ", locked" : ""}`}
                    className={
                      "journey-level " +
                      (n === journeyLevel
                        ? "current"
                        : n <= best
                          ? "done"
                          : "locked")
                    }
                    disabled={n > Math.max(best + 1, journeyLevel)}
                    onClick={() => start(n)}
                  >
                    {n <= best && n !== journeyLevel ? (
                      <Check size={17} />
                    ) : n > Math.max(best + 1, journeyLevel) ? (
                      <Lock size={14} />
                    ) : (
                      String(n).padStart(2, "0")
                    )}
                  </button>
                  <div
                    className={
                      "track-line " + (n < journeyLevel ? "filled" : "")
                    }
                  />
                </React.Fragment>
              ))}
            </div>
            <p>Every little pawstep counts.</p>
          </div>
          <footer>
            <span>
              <Leaf size={14} /> Made for curious minds & cat people.
            </span>
            <span>
              Feeling purrfect? <Heart size={13} />
            </span>
          </footer>
        </section>
      </main>
      <nav
        className="mobile-nav"
        aria-label="Mobile navigation"
        inert={!!modal}
      >
        <button
          aria-label="Play board"
          aria-current={!modal ? "page" : undefined}
          onClick={() =>
            document.querySelector(".game-panel")?.scrollIntoView({
              behavior:
                prefs.motion &&
                !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
                  ? "smooth"
                  : "instant",
              block: "start",
            })
          }
        >
          <Gamepad2 size={21} />
          <span>Play</span>
        </button>
        <button
          aria-label="Browse game modes"
          onClick={() => setModal("modes")}
        >
          <Grid2X2 size={20} />
          <span>Modes</span>
        </button>
        <button aria-label="Browse levels" onClick={() => setModal("levels")}>
          <Trophy size={20} />
          <span>Journey</span>
        </button>
        <button aria-label="Your settings" onClick={() => openUser("profile")}>
          <UserRound size={20} />
          <span>You</span>
        </button>
      </nav>
      {toast && (
        <div className="toast" role="status">
          <Lightbulb size={17} />
          {toast}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Game menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              aria-label="Close menu"
              onClick={() => setModal(null)}
            >
              <X size={20} />
            </button>
            <div className="modal-symbol">
              <Sparkles size={26} />
            </div>
            {modal === "user" ? (
              <UserSettings
                tab={userTab}
                setTab={setUserTab}
                profile={profile}
                setProfile={setProfile}
                prefs={prefs}
                setPrefs={setPrefs}
                music={music}
                sound={sound}
                setSound={setSound}
                records={records}
                onOpen={setModal}
              />
            ) : modal === "customize" ? (
              <Customize value={prefs} onChange={setPrefs} />
            ) : modal === "mode-info" ? (
              <div
                className="mode-intro"
                style={{ "--mode-accent": MODES[modeChoice].accent }}
              >
                <span>{MODES[modeChoice].icon}</span>
                <small>{MODES[modeChoice].tag}</small>
                <h2>{MODES[modeChoice].name}</h2>
                <p>{MODES[modeChoice].description}</p>
                <div className="mode-intro-note">
                  A fresh run starts at level 1. Your current saved board will
                  be replaced. Progress and records stay safe.
                </div>
                <button
                  className="primary"
                  onClick={() => start(1, modeChoice)}
                >
                  Let's play <ArrowRight size={15} />
                </button>
                <button
                  className="text-button"
                  onClick={() => setModal("modes")}
                >
                  Explore all seven modes
                </button>
              </div>
            ) : modal === "modes" ? (
              <ModePicker current={mode} onChoose={(m) => start(1, m)} />
            ) : modal === "daily" ? (
              <>
                <h2>The midnight challenge.</h2>
                <p>
                  A new expert puzzle every day. Eight breeds, one spare tube.
                  Your current game will be replaced when you start.
                </p>
                <div className="daily-date">☾ {today()} · EXPERT</div>
                <button
                  className="primary"
                  onClick={() => start(dailySeed(), "daily")}
                >
                  Start today’s challenge <ArrowRight size={16} />
                </button>
                <button className="text-button" onClick={() => setModal(null)}>
                  Keep my current game
                </button>
              </>
            ) : modal === "stats" ? (
              <>
                <h2>Your little victories.</h2>
                <p>Every cat counts. Every win is yours.</p>
                <div className="stats-grid">
                  <div>
                    <b>
                      {
                        Object.keys(records).filter((k) =>
                          k.startsWith("classic:"),
                        ).length
                      }
                    </b>
                    <span>LEVELS CLEARED</span>
                  </div>
                  <div>
                    <b>
                      {Object.values(records).reduce(
                        (n, r) => n + (r.stars || 0),
                        0,
                      )}
                    </b>
                    <span>STARS EARNED</span>
                  </div>
                  <div>
                    <b>
                      {
                        Object.keys(records).filter((k) =>
                          k.startsWith("daily:"),
                        ).length
                      }
                    </b>
                    <span>DAILY WINS</span>
                  </div>
                  <div>
                    <b>
                      {Object.keys(records).length
                        ? Math.min(
                            ...Object.values(records).map((r) => r.moves),
                          )
                        : "—"}
                    </b>
                    <span>BEST MOVES</span>
                  </div>
                </div>
                <h3 className="achievement-title">THE TROPHY SHELF</h3>
                {[
                  [
                    "First purr",
                    "Finish your first puzzle",
                    Object.keys(records).length >= 1,
                  ],
                  [
                    "Cat whisperer",
                    "Earn 3 stars on a puzzle",
                    Object.values(records).some((r) => r.stars === 3),
                  ],
                  [
                    "Night owl",
                    "Complete a daily challenge",
                    Object.keys(records).some((k) => k.startsWith("daily:")),
                  ],
                  [
                    "Nine lives",
                    "Complete 9 different puzzles",
                    Object.keys(records).length >= 9,
                  ],
                ].map(([name, desc, unlocked]) => (
                  <div
                    className={"achievement " + (unlocked ? "unlocked" : "")}
                    key={name}
                  >
                    <span>
                      {unlocked ? <Trophy size={19} /> : <Lock size={19} />}
                    </span>
                    <div>
                      <b>{name}</b>
                      <small>{desc}</small>
                    </div>
                    {unlocked && <Check size={16} />}
                  </div>
                ))}
                <p className="star-rule">
                  ★★★ ≤ 65 moves · ★★ ≤ 90 · ★ for every win
                </p>
              </>
            ) : modal === "how" ? (
              <>
                <h2>The art of herding cats.</h2>
                <p>
                  Match the same breed and coat pattern, not just a similar
                  color. Tap a tube to lift its top cat. Then tap an empty tube,
                  or one with the same color on top.
                </p>
                <p>
                  Each tube holds four cats. Sort every color into its own tube
                  to finish the level. Stuck? Undo a move or ask for a hint.
                </p>
                <button className="primary" onClick={() => setModal(null)}>
                  Let's purr <ArrowRight size={16} />
                </button>
              </>
            ) : modal === "restart" ? (
              <>
                <h2>A fresh perspective?</h2>
                <p>
                  Restart this level with a clean slate. Your current moves will
                  be reset.
                </p>
                <button
                  className="primary"
                  onClick={() => start(level, mode, challengeDate)}
                >
                  Start fresh <RotateCcw size={16} />
                </button>
                <button className="text-button" onClick={() => setModal(null)}>
                  Keep going
                </button>
              </>
            ) : (
              <LevelBrowser
                current={journeyLevel}
                best={best}
                records={records}
                onStart={(n) => start(n)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
