import { Lightbulb, RotateCcw, Undo2 } from "lucide-react";

export default function Controls({
  canUndo,
  canHint,
  onUndo,
  onRestart,
  onHint,
}) {
  return (
    <div className="controls">
      <button onClick={onUndo} disabled={!canUndo}>
        <span>
          <Undo2 size={20} />
        </span>
        Undo <kbd>Z</kbd>
      </button>
      <button onClick={onRestart}>
        <span>
          <RotateCcw size={19} />
        </span>
        Restart
      </button>
      <div className="control-separator" />
      <button className="hint-button" onClick={onHint} disabled={!canHint}>
        <span>
          <Lightbulb size={20} />
        </span>
        A little hint <span className="hint-badge">FREE</span>
      </button>
    </div>
  );
}
