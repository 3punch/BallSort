import {
  ChevronRight,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import Cat from "../Cat";

export default function TopBar({ sound, onToggleSound, avatar, onUser }) {
  return (
    <header>
      <div className="breadcrumb">
        The cat lounge <ChevronRight size={14} />
        <span>Night lounge</span>
      </div>
      <div className="header-actions">
        <button
          className="icon-button customize-button"
          aria-label="Customize game"
          title="Customize your lounge"
          onClick={() => onUser("appearance")}
        >
          <SlidersHorizontal size={17} />
        </button>
        <span className="online-dot" /> Stay curious{" "}
        <button
          className="icon-button"
          aria-label={sound ? "Mute meow effects" : "Enable meow effects"}
          aria-pressed={sound}
          title={sound ? "Mute meow effects" : "Enable meow effects"}
          onClick={onToggleSound}
        >
          {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <button
          className="avatar"
          onClick={() => onUser("profile")}
          title="Your profile & settings"
          aria-label="Open user settings"
        >
          <Cat kind={avatar} />
          <span />
        </button>
      </div>
    </header>
  );
}
