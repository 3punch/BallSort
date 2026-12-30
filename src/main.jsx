import { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts.css";
import "./style.css";
import "./atelier.css";
import "./customize.css";
import "./user-settings.css";
import "./expansion.css";
import "./mobile.css";
import "./sanctuary.css";
import "./living-world.css";
import App, { SESSION_KEY } from "./App";

/**
 * Last line of defence: if rendering throws (for example because of a saved
 * board from a future version), offer to discard only the current board.
 * Progress, records, profile and preferences are never touched.
 */
class CrashGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error, info) {
    console.error("Purrfect crashed", error, info.componentStack);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="crash-guard" role="alert">
        <h1>The cats knocked something over.</h1>
        <p>
          Your progress, stars and settings are safe. Resetting clears only the
          board you were playing.
        </p>
        <button
          className="primary"
          onClick={() => {
            try {
              localStorage.removeItem(SESSION_KEY);
            } catch {
              /* storage unavailable */
            }
            location.reload();
          }}
        >
          Reset this board
        </button>
      </div>
    );
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CrashGuard>
      <App />
    </CrashGuard>
  </StrictMode>,
);
