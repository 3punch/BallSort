// Coalesce synchronous storage work outside the move animation. Flush when the
// page is hidden so a quick app switch/reload does not discard the latest move.
export function createSessionSaver(write, delay = 400) {
  let pending, timer;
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
    schedule(value) {
      pending = value;
      clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
  };
}
