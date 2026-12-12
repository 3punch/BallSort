export const DEFAULT_PREFS = {
  theme: "midnight",
  accent: "lilac",
  glass: "crystal",
  motion: true,
  numbers: true,
  scenery: true,
};
export const THEMES = [
  {
    id: "midnight",
    name: "Moonlit plum",
    colors: ["#191421", "#70527e", "#d0b1f4"],
  },
  {
    id: "forest",
    name: "Forest hideaway",
    colors: ["#141f1d", "#3f695e", "#b4cbb2"],
  },
  {
    id: "cocoa",
    name: "Cocoa café",
    colors: ["#261b18", "#8b6651", "#e6c09c"],
  },
];
export const ACCENTS = [
  { id: "lilac", name: "Lilac", color: "#c7a5e5" },
  { id: "peach", name: "Apricot", color: "#edb489" },
  { id: "sage", name: "Sage", color: "#aed1bb" },
  { id: "rose", name: "Rose", color: "#e4aac5" },
];
export function cleanPrefs(value) {
  const v = value && typeof value === "object" ? value : {};
  return {
    theme: THEMES.some((t) => t.id === v.theme) ? v.theme : DEFAULT_PREFS.theme,
    accent: ACCENTS.some((a) => a.id === v.accent)
      ? v.accent
      : DEFAULT_PREFS.accent,
    glass: ["crystal", "aurora", "etched"].includes(v.glass)
      ? v.glass
      : "crystal",
    motion: typeof v.motion === "boolean" ? v.motion : true,
    numbers: typeof v.numbers === "boolean" ? v.numbers : true,
    scenery: typeof v.scenery === "boolean" ? v.scenery : true,
  };
}
