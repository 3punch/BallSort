import { useCallback, useEffect, useRef } from "react";
import { playBloom } from "../bloomAudio.js";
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
  return useCallback((completedKind = null) => {
    if (!enabledRef.current) return;
    try {
      const Ctor =
        window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      const ctx = context.current || (context.current = new Ctor());
      stop.current?.();
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const stopMove = playMeow(ctx);
      const stopBloom =
        completedKind === null ? null : playBloom(ctx, completedKind);
      stop.current = () => {
        stopMove();
        stopBloom?.();
      };
    } catch {
      /* Audio is optional; never break a move over it. */
    }
  }, []);
}
