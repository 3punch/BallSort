// Vite fingerprints every emitted asset. Only the active theme is requested.
const artwork = import.meta.glob("./assets/sanctuaries/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
export const SANCTUARIES = {
  midnight: {
    title: "The moonkeeper’s atelier",
    note: "Where little dreams curl up.",
    color: "#32223f",
  },
  forest: {
    title: "The fern & whisker nook",
    note: "A quiet pause beneath the pines.",
    color: "#193d32",
  },
  cocoa: {
    title: "The rainy-day café",
    note: "Warm cups. Softer paws.",
    color: "#4b3024",
  },
};
export function sanctuaryArt(theme) {
  const id = Object.hasOwn(SANCTUARIES, theme) ? theme : "midnight";
  const url = (width) => artwork[`./assets/sanctuaries/${id}-${width}.webp`];
  return {
    ...SANCTUARIES[id],
    id,
    src: url(640),
    srcSet: [320, 640, 960].map((w) => `${url(w)} ${w}w`).join(", "),
  };
}
