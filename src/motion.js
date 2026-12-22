/** Whether full animation is allowed by both the user and the system. */
export function motionAllowed(prefs) {
  return (
    !!prefs.motion &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}
/** @param {{ motion: boolean }} prefs */
export function scrollBehavior(prefs) {
  return motionAllowed(prefs) ? "smooth" : "instant";
}
