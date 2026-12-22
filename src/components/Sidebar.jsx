import {
  ChevronRight,
  CircleHelp,
  Grid2X2,
  Heart,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";

export default function Sidebar({ inert, onOpen, onUser, onToggleCollection }) {
  return (
    <aside className="sidebar" inert={inert}>
      <a className="brand" href="#" onClick={(e) => e.preventDefault()}>
        <div className="brand-icon">✦</div>purrfect<span>®</span>
      </a>
      <div className="sidebar-content">
        <p className="nav-label">THE COZY CAT CLUB</p>
        <button className="nav-item active" onClick={() => onOpen(null)}>
          <Grid2X2 size={19} /> Let's purr <span className="nav-dot" />
        </button>
        <button className="nav-item" onClick={() => onOpen("stats")}>
          <Trophy size={19} /> Stats & achievements <ChevronRight size={16} />
        </button>
        <button className="nav-item" onClick={() => onOpen("how")}>
          <CircleHelp size={19} /> How to play <ChevronRight size={16} />
        </button>
        <button className="nav-item" onClick={onToggleCollection}>
          <Heart size={19} /> Meet the cats <ChevronRight size={16} />
        </button>
        <button className="nav-item" onClick={() => onUser("profile")}>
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
  );
}
