import { useEffect, useState } from "react";

/** True while the tab is hidden; timers and music freeze on hidden tabs. */
export default function useDocumentHidden() {
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const listener = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  }, []);
  return hidden;
}
