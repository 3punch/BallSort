// Coalesce synchronous storage work outside the move animation. Flush when the
// page is hidden so a quick app switch/reload does not discard the latest move.
// @ts-check
/**
 * @template T
 * @param {(value: T) => void} write
 * @param {number} [delay]
 */
export function createSessionSaver(write, delay = 400) {
  /** @type {T | undefined} */
  let pending;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (pending !== undefined) {
      const value = pending;
      pending = undefined;
      write(value);
    }
  }
  return {
    /** @param {T} value */
    schedule(value) {
      pending = value;
      clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
  };
}
