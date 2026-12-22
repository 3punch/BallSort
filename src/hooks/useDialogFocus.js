import { useEffect } from "react";

const FOCUSABLE = "button:not(:disabled),input,select,textarea,a[href]";

/**
 * Modal focus management: lock page scroll, move focus into the dialog, trap
 * Tab/Shift+Tab, close on Escape and restore focus to the trigger on close.
 * @param {import("react").RefObject<HTMLElement|null>} ref
 * @param {unknown} openKey  dialog identity; focus moves when it changes
 * @param {() => void} onClose
 */
export default function useDialogFocus(ref, openKey, onClose) {
  useEffect(() => {
    if (!openKey) return;
    const previous = /** @type {HTMLElement|null} */ (document.activeElement);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      /** @type {HTMLElement[]} */ ([
        ...(ref.current?.querySelectorAll(FOCUSABLE) ?? []),
      ]);
    focusables()[0]?.focus();
    /** @param {KeyboardEvent} e */
    const listener = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
    // onClose is intentionally excluded: it must not re-run focus placement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey, ref]);
}
