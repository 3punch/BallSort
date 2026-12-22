import { useCallback, useEffect, useRef } from "react";
import { playMeow } from "../meow.js";

/**
 * Returns a stable function that plays one synthesized meow. One AudioContext
 * is created lazily on the first user-initiated move and closed on unmount.
 * @param {boolean} enabled
 */
export default function useMeow(enabled) {
  const context = useRef(/** @type {AudioContext|null} */ (null));
  const stop = useRef(/** @type {(() => void)|null} */ (null));
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    if (!enabled) stop.current?.();
  }, [enabled]);
  useEffect(
    () => () => {
      stop.current?.();
      void context.current?.close().catch(() => {});
    },
    [],
  );
  return useCallback(() => {
    if (!enabledRef.current) return;
    try {
      const Ctor =
        window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      const ctx = context.current || (context.current = new Ctor());
      stop.current?.();
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      stop.current = playMeow(ctx);
    } catch {
      /* Audio is optional; never break a move over it. */
    }
  }, []);
}
