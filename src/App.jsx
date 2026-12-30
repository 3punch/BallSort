import LivingWorld from "./components/LivingWorld";
import {
  buyDecoration,
  cleanIsland,
  islandWallet,
  restoredElements,
} from "./livingWorld";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  ArrowUpRight,
  Heart,
  Leaf,
  Lightbulb,
  Sparkles,
  X,
} from "lucide-react";
import MusicPlayer from "./MusicPlayer";
import UserSettings from "./UserSettings";
import LevelBrowser from "./LevelBrowser";
import ModePicker from "./ModePicker";
import useLoungeMusic from "./useLoungeMusic";
import { cleanProfile } from "./userProfile";
import { cleanPrefs, ACCENTS } from "./preferences";
import { TOTAL_LEVELS } from "./catalog";
import { modeRecordKey, moveCats, legalMoves } from "./game/rules.js";
import {
  createSession,
  restoreSession,
  sessionReducer,
  status as sessionStatus,
  toSaved,
} from "./game/session.js";
import { createSessionSaver } from "./sessionSaver";
import {
  readSaved,
  writeSaved,
  validSession,
  today,
  dailySeed,
  recordWin,
  cleanRecords,
  DAILY_LEVEL_MAX,
} from "./progress";
import usePersistentState from "./hooks/usePersistentState";
import useDocumentHidden from "./hooks/useDocumentHidden";
import useDialogFocus from "./hooks/useDialogFocus";
import useMeow from "./hooks/useMeow";
import { motionAllowed, scrollBehavior } from "./motion";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import {
  Hero,
  SectionHeading,
  ModeShortcuts,
  FeatureRow,
  CatCollection,
} from "./components/Lobby";
import GamePanel from "./components/GamePanel";
import Controls from "./components/Controls";
import Journey from "./components/Journey";
import MobileNav from "./components/MobileNav";
import FlyingCat, { measureFlight } from "./components/FlyingCat";
import StatsPanel from "./panels/StatsPanel";
import {
  ModeInfoPanel,
  DailyPanel,
  HowPanel,
  RestartPanel,
} from "./panels/SimplePanels";

export const SESSION_KEY = "purr-session-v2";
const FLIGHT_MS = 380;
const REJECT_MS = 400;
const TOAST_MS = 2500;

const clampLevel = (n, mode) =>
  Math.max(
    1,
    Math.min(mode === "daily" ? DAILY_LEVEL_MAX : TOTAL_LEVELS, Math.floor(n)),
  );

function initialSession() {
  const saved = readSaved(SESSION_KEY, null);
  if (validSession(saved)) return restoreSession(saved);
  const level = clampLevel(Number(readSaved("purr-level", 1)) || 1, "classic");
  return createSession({ level, mode: "classic", date: today() });
}

/** Toast copy for engine events; null means "no toast". */
function toastFor(event) {
  switch (event.type) {
    case "moved":
      return event.shuffled
        ? "Portal party! The tubes moved three places."
        : null;
    case "rejected":
      return "Match the top color, or use an empty tube.";
    case "life-lost":
      return event.remaining > 0
        ? "A life slipped away. Take a breath — keep going!"
        : "All nine lives used. Try a fresh route.";
    case "hint":
      if (event.tone === "move" || event.tone === "unknown")
        return "Move the lifted cat to the glowing tube.";
      if (event.tone === "stuck")
        return event.undo
          ? `No way home from here. Undo ${event.undo} move${event.undo > 1 ? "s" : ""} to get back on a winning path.`
          : "No way home from this board. Restart for a fresh route.";
      return null;
    default:
      return null;
  }
}

export default function App() {
  const [session, dispatch] = useReducer(
    sessionReducer,
    undefined,
    initialSession,
  );
  const status = sessionStatus(session);
  const { won, lost } = status;

  const [profile, setProfile] = usePersistentState(
    "purr-profile",
    null,
    cleanProfile,
  );
  const [prefs, setPrefs] = usePersistentState(
    "purr-preferences",
    null,
    cleanPrefs,
  );
  const [sound, setSound] = usePersistentState(
    "purr-effects",
    true,
    (v) => v !== false,
  );
  const [records, setRecords] = usePersistentState(
    "purr-records",
    {},
    cleanRecords,
  );
  const [island, setIsland] = usePersistentState(
    "purr-island-v1",
    null,
    cleanIsland,
  );
  const wallet = useMemo(
    () => islandWallet(island, records),
    [island, records],
  );
  const buyIslandItem = useCallback(
    (id) => setIsland((previous) => buyDecoration(previous, id, records)),
    [setIsland, records],
  );
  const changeIslandTime = useCallback(
    (night) => setIsland((previous) => ({ ...previous, night })),
    [setIsland],
  );
  const [best, setBest] = usePersistentState("purr-best", 0, (v) =>
    Math.min(TOTAL_LEVELS, Math.max(0, Math.floor(Number(v)) || 0)),
  );

  const visitPuzzle = useCallback(() => {
    document
      .querySelector(".game-panel")
      ?.scrollIntoView({ block: "start", behavior: scrollBehavior(prefs) });
  }, [prefs]);
  const [modal, setModal] = useState(null);
  const [userTab, setUserTab] = useState("profile");
  const [modeChoice, setModeChoice] = useState("classic");
  const [collection, setCollection] = useState(false);
  const [flight, setFlight] = useState(null);
  const [rejected, setRejected] = useState(null);
  const [toast, setToast] = useState("");
  const hidden = useDocumentHidden();
  const meow = useMeow(sound);
  const flightTimer = useRef(null);
  const rejectTimer = useRef(null);
  const dialogRef = useRef(null);

  const music = useLoungeMusic({
    mode: session.mode,
    section: !!modal,
    won,
    lost,
    paused: session.paused,
    hidden,
  });

  // --- Persistence: debounced, flushed when the page is hidden or closed. ---
  const saver = useRef(null);
  if (!saver.current)
    saver.current = createSessionSaver((value) =>
      writeSaved(SESSION_KEY, value),
    );
  useEffect(() => {
    const flush = () => saver.current.flush();
    const onVisibility = () => document.hidden && flush();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const {
    board,
    history,
    seconds,
    spent,
    lifeLost,
    lastAction,
    buddyAll,
    level,
    mode,
    date,
  } = session;
  useEffect(() => {
    saver.current.schedule(toSaved(session));
    // Selection and hints are transient and intentionally not persisted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    board,
    history,
    seconds,
    spent,
    lifeLost,
    lastAction,
    buddyAll,
    level,
    mode,
    date,
  ]);

  // --- Appearance preferences drive CSS via data attributes. ---
  useEffect(() => {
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

  // --- Clock: frozen by pause, menus, hidden tabs and finished games. ---
  const clockRunning = !session.paused && !status.over && !modal && !hidden;
  useEffect(() => {
    if (!clockRunning) return;
    const t = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(t);
  }, [clockRunning]);

  // --- Wins update records exactly once per transition to solved. ---
  useEffect(() => {
    if (!won) return;
    if (mode === "classic") setBest((b) => Math.max(b, level));
    setRecords((r) =>
      recordWin(r, modeRecordKey(mode, level, date), spent, seconds),
    );
    // Record only on the won transition; later ticks must not re-record.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  // --- Engine events → feedback (sound, shake, toasts). ---
  const event = session.event;
  useEffect(() => {
    if (!event) return;
    if (event.type === "moved") {
      const before = new Set(restoredElements(session.history.at(-1) || []));
      const completed = restoredElements(board).find(
        (kind) => !before.has(kind),
      );
      meow(completed ?? null);
      if (completed !== undefined)
        setToast(
          "A little part of your world came alive. Visit your island above!",
        );
    }
    if (event.type === "rejected") {
      setRejected(event.tube);
      clearTimeout(rejectTimer.current);
      rejectTimer.current = setTimeout(() => setRejected(null), REJECT_MS);
    }
    const message = toastFor(event);
    if (message) setToast(message);
    else if (event.type === "moved" && !won && !legalMoves(board).length)
      setToast("No moves left. Undo or ask for a hint to find a way out.");
    // React to each event once, keyed by its sequence number.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.seq]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(
    () => () => {
      clearTimeout(flightTimer.current);
      clearTimeout(rejectTimer.current);
    },
    [],
  );

  useDialogFocus(dialogRef, modal, () => setModal(null));

  // --- Commands ---
  const start = useCallback((n, nextMode = "classic", nextDate = today()) => {
    clearTimeout(flightTimer.current);
    clearTimeout(rejectTimer.current);
    setFlight(null);
    setRejected(null);
    const target = clampLevel(n, nextMode);
    if (nextMode === "classic") writeSaved("purr-level", target);
    dispatch({ type: "start", level: target, mode: nextMode, date: nextDate });
    setModal(null);
  }, []);
  function openUser(tab = "profile") {
    setUserTab(tab);
    setModal("user");
  }

  // Taps read the latest state through a ref so the memoised board's
  // callback stays stable across clock ticks.
  const latest = useRef({ session, locked: false, prefs });
  latest.current = { session, locked: !!flight || !!modal || hidden, prefs };
  const tap = useCallback((i) => {
    const { session: s, locked, prefs: p } = latest.current;
    if (locked) return;
    if (s.selected !== null && s.selected !== i && motionAllowed(p)) {
      const result = moveCats(s.board, s.selected, i, {
        mode: s.mode,
        buddyAll: s.buddyAll,
        spent: s.spent,
      });
      const next =
        result && measureFlight(s.selected, result, s.board[s.selected].at(-1));
      if (next) {
        setFlight(next);
        clearTimeout(flightTimer.current);
        flightTimer.current = setTimeout(() => setFlight(null), FLIGHT_MS);
      }
    }
    dispatch({ type: "tap", tube: i });
  }, []);
  const endFlight = useCallback(() => {
    clearTimeout(flightTimer.current);
    setFlight(null);
  }, []);
  const undo = useCallback(() => {
    if (latest.current.locked) return;
    dispatch({ type: "undo" });
  }, []);

  // Keyboard: Z undoes, 1–9 pick tubes, Escape drops the lifted cat.
  useEffect(() => {
    const onKey = (e) => {
      if (modal || e.ctrlKey || e.metaKey || e.altKey) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !session.paused) {
        e.preventDefault();
        undo();
      } else if (/^[1-9]$/.test(key) && Number(key) <= board.length) {
        e.preventDefault();
        tap(Number(key) - 1);
      } else if (key === "escape" && session.selected !== null) {
        dispatch({ type: "tap", tube: session.selected });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, session.paused, session.selected, board.length, undo, tap]);

  const journeyLevel =
    mode !== "classic" ? Math.min(TOTAL_LEVELS, Math.max(1, best + 1)) : level;
  const nextAfterWin = () =>
    start(
      mode === "daily"
        ? Math.min(TOTAL_LEVELS, Math.max(1, best + 1))
        : level >= TOTAL_LEVELS
          ? 1
          : level + 1,
      mode === "daily" ? "classic" : mode,
    );

  function renderPanel() {
    switch (modal) {
      case "user":
        return (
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
        );
      case "mode-info":
        return (
          <ModeInfoPanel
            mode={modeChoice}
            onStart={() => start(1, modeChoice)}
            onBrowse={() => setModal("modes")}
          />
        );
      case "modes":
        return <ModePicker current={mode} onChoose={(m) => start(1, m)} />;
      case "daily":
        return (
          <DailyPanel
            date={today()}
            onStart={() => start(dailySeed(), "daily")}
            onCancel={() => setModal(null)}
          />
        );
      case "stats":
        return <StatsPanel records={records} />;
      case "how":
        return <HowPanel onClose={() => setModal(null)} />;
      case "restart":
        return (
          <RestartPanel
            onRestart={() => start(level, mode, date)}
            onCancel={() => setModal(null)}
          />
        );
      default:
        return (
          <LevelBrowser
            current={journeyLevel}
            best={best}
            records={records}
            onStart={(n) => start(n)}
          />
        );
    }
  }

  return (
    <div className={"app mode-" + mode}>
      {flight && <FlyingCat flight={flight} onDone={endFlight} />}
      <Sidebar
        inert={!!modal}
        onOpen={setModal}
        onUser={openUser}
        onToggleCollection={() => setCollection((c) => !c)}
      />
      <main inert={!!modal}>
        <TopBar
          sound={sound}
          onToggleSound={() => setSound((s) => !s)}
          avatar={profile.avatar}
          onUser={openUser}
        />
        <section className="content">
          <Hero
            mode={mode}
            theme={prefs.theme}
            onModes={() => setModal("modes")}
            onSanctuary={() => openUser("appearance")}
          />
          <LivingWorld
            board={session.board}
            wallet={wallet}
            onBuy={buyIslandItem}
            onNight={changeIslandTime}
            onPlay={visitPuzzle}
          />
          <SectionHeading
            index="01"
            title="Choose your mood"
            note="A different kind of challenge."
          />
          <ModeShortcuts
            mode={mode}
            prefs={prefs}
            onPreview={(key) => {
              setModeChoice(key);
              setModal("mode-info");
            }}
          />
          <FeatureRow
            dailyChosen={mode === "daily"}
            dailyDone={!!records["daily:" + today()]}
            onDaily={() =>
              mode === "daily" && date === today()
                ? setToast("You are playing today’s challenge.")
                : setModal("daily")
            }
            collection={collection}
            onToggleCollection={() => setCollection((c) => !c)}
          />
          {collection && <CatCollection />}
          <SectionHeading
            index="02"
            title="The sorting lounge"
            note="One pawstep at a time."
            className="play-heading"
          />
          <div className="session-strip">
            <span>
              <span className="save-dot" /> Progress saved on this device
            </span>
            <button onClick={() => setModal("stats")}>
              Your stats <ArrowUpRight size={12} />
            </button>
          </div>
          <GamePanel
            session={session}
            status={status}
            flight={flight}
            rejected={rejected}
            onTap={tap}
            onBuddy={(all) => dispatch({ type: "buddy", all })}
            onTogglePause={() =>
              dispatch({ type: "pause", paused: !session.paused })
            }
            onResume={() => dispatch({ type: "pause", paused: false })}
            onRetry={() => start(level, mode, date)}
            onNext={nextAfterWin}
            onModes={() => setModal("modes")}
          />
          <Controls
            canUndo={
              !!history.length && !session.paused && !status.over && !flight
            }
            canHint={!session.paused && !status.over && !flight}
            onUndo={undo}
            onRestart={() => setModal("restart")}
            onHint={() => dispatch({ type: "hint" })}
          />
          <MusicPlayer music={music} onSettings={() => openUser("audio")} />
          <Journey
            current={journeyLevel}
            best={best}
            onStart={(n) => start(n)}
            onBrowse={() => setModal("levels")}
          />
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
      <MobileNav
        inert={!!modal}
        playing={!modal}
        onPlay={() =>
          document.querySelector(".game-panel")?.scrollIntoView({
            behavior: scrollBehavior(prefs),
            block: "start",
          })
        }
        onModes={() => setModal("modes")}
        onLevels={() => setModal("levels")}
        onUser={() => openUser("profile")}
      />
      {toast && (
        <div className="toast" role="status">
          <Lightbulb size={17} />
          {toast}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div
            ref={dialogRef}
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
            {renderPanel()}
          </div>
        </div>
      )}
    </div>
  );
}
