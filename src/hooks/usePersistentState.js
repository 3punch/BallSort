import { useEffect, useState } from "react";
import { readSaved, writeSaved } from "../progress.js";

/**
 * State mirrored to localStorage. `clean` validates untrusted stored data so a
 * corrupted or hand-edited value can never reach the UI.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @param {(raw: unknown) => T} [clean]
 * @returns {[T, import("react").Dispatch<import("react").SetStateAction<T>>]}
 */
export default function usePersistentState(key, fallback, clean) {
  const [value, setValue] = useState(() => {
    const raw = readSaved(key, fallback);
    return clean ? clean(raw) : raw;
  });
  useEffect(() => writeSaved(key, value), [key, value]);
  return [value, setValue];
}
