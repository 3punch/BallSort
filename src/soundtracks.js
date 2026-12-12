const moonChords = [
  [48, 55, 59, 62],
  [45, 52, 55, 59],
  [41, 48, 52, 57],
  [43, 50, 55, 59],
];
export const TRACKS = {
  lounge: {
    name: "Moonlight & whiskers",
    section: "Classic lounge",
    bpm: 72,
    wave: "triangle",
    chords: moonChords,
    melody: [
      [76, 79, 74, 71, 74, 79, 83, 79],
      [76, 72, 71, 67, 71, 74, 76, 71],
      [69, 72, 76, 79, 76, 72, 69, 67],
      [71, 74, 79, 81, 79, 74, 71, 67],
    ],
    density: 2,
  },
  daily: {
    name: "A new little dawn",
    section: "Daily challenge",
    bpm: 82,
    wave: "sine",
    chords: [
      [50, 57, 61, 66],
      [47, 54, 57, 61],
      [43, 50, 54, 59],
      [45, 52, 57, 61],
    ],
    melody: [
      [78, 81, 85, 81, 78, 76, 73, 76],
      [78, 73, 69, 73, 76, 78, 81, 78],
      [74, 78, 81, 78, 74, 73, 71, 74],
      [73, 76, 81, 85, 81, 78, 76, 73],
    ],
    density: 2,
  },
  rush: {
    name: "Paws on the run",
    section: "Midnight rush",
    bpm: 108,
    wave: "triangle",
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [48, 55, 60, 64],
      [43, 50, 55, 59],
    ],
    melody: [
      [81, 76, 79, 81, 84, 81, 79, 76],
      [77, 81, 84, 81, 77, 76, 72, 76],
      [79, 84, 88, 84, 79, 76, 79, 84],
      [79, 83, 86, 83, 79, 76, 74, 79],
    ],
    density: 1,
  },
  precision: {
    name: "Quiet calculations",
    section: "Perfect paws",
    bpm: 84,
    wave: "sine",
    chords: [
      [48, 55, 60, 64],
      [52, 59, 64, 67],
      [45, 52, 57, 60],
      [43, 50, 55, 62],
    ],
    melody: [
      [72, 76, 79, 84, 79, 76, 72, 67],
      [76, 79, 83, 88, 83, 79, 76, 71],
      [69, 72, 76, 81, 76, 72, 69, 64],
      [67, 71, 74, 79, 74, 71, 67, 62],
    ],
    density: 4,
  },
  mystery: {
    name: "Behind the velvet moon",
    section: "Peek-a-meow",
    bpm: 60,
    wave: "sine",
    chords: [
      [50, 57, 60, 65],
      [46, 53, 57, 62],
      [43, 50, 53, 58],
      [45, 52, 57, 60],
    ],
    melody: [
      [77, 81, 84, 81, 77, 76, 72, 69],
      [74, 77, 81, 77, 74, 72, 69, 65],
      [70, 74, 77, 74, 70, 69, 65, 62],
      [72, 76, 81, 76, 72, 69, 64, 69],
    ],
    density: 2,
  },
  settings: {
    name: "Your cozy corner",
    section: "Menus & your profile",
    bpm: 66,
    wave: "sine",
    chords: [
      [53, 60, 64, 69],
      [50, 57, 60, 64],
      [46, 53, 57, 62],
      [48, 55, 60, 64],
    ],
    melody: [
      [81, 76, 72, 76, 81, 84, 81, 76],
      [77, 74, 69, 74, 77, 81, 77, 74],
      [74, 70, 65, 70, 74, 77, 74, 70],
      [76, 72, 67, 72, 76, 79, 76, 72],
    ],
    density: 4,
  },
  victory: {
    name: "Nine little celebrations",
    section: "Puzzle complete",
    bpm: 96,
    wave: "triangle",
    chords: [
      [48, 55, 60, 64],
      [53, 60, 64, 69],
      [55, 62, 67, 71],
      [48, 55, 60, 67],
    ],
    melody: [
      [72, 76, 79, 84, 88, 84, 79, 76],
      [77, 81, 84, 89, 88, 84, 81, 77],
      [79, 83, 86, 91, 86, 83, 79, 74],
      [84, 79, 76, 72, 76, 79, 84, 88],
    ],
    density: 1,
  },
  rest: {
    name: "One more little life",
    section: "Try again",
    bpm: 64,
    wave: "sine",
    chords: [
      [45, 52, 57, 60],
      [50, 57, 60, 65],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
    ],
    melody: [
      [76, 72, 69, 64, 69, 72, 76, 72],
      [77, 74, 69, 65, 69, 74, 77, 74],
      [77, 72, 69, 65, 69, 72, 77, 72],
      [79, 74, 71, 67, 71, 74, 79, 74],
    ],
    density: 4,
  },
};
Object.assign(TRACKS, {
  portal: {
    name: "Through the lavender door",
    section: "Portal party",
    bpm: 90,
    wave: "sine",
    chords: [
      [51, 58, 62, 65],
      [48, 55, 58, 63],
      [44, 51, 55, 60],
      [46, 53, 58, 62],
    ],
    melody: [
      [79, 82, 86, 82, 79, 77, 74, 77],
      [75, 79, 82, 87, 82, 79, 75, 70],
      [72, 75, 79, 84, 79, 75, 72, 67],
      [74, 77, 82, 86, 82, 77, 74, 70],
    ],
    density: 2,
  },
  buddy: {
    name: "Two tails, one tune",
    section: "Buddy lift",
    bpm: 88,
    wave: "triangle",
    chords: [
      [53, 60, 65, 69],
      [55, 62, 67, 71],
      [48, 55, 60, 64],
      [50, 57, 62, 65],
    ],
    melody: [
      [77, 81, 84, 81, 77, 72, 77, 81],
      [79, 83, 86, 83, 79, 74, 79, 83],
      [76, 79, 84, 79, 76, 72, 76, 79],
      [77, 81, 86, 81, 77, 74, 77, 81],
    ],
    density: 2,
  },
  lives: {
    name: "A heartbeat ahead",
    section: "Nine lives",
    bpm: 112,
    wave: "triangle",
    chords: [
      [47, 54, 59, 62],
      [43, 50, 55, 59],
      [50, 57, 62, 66],
      [45, 52, 57, 61],
    ],
    melody: [
      [83, 78, 81, 83, 86, 83, 81, 78],
      [79, 74, 78, 79, 83, 79, 78, 74],
      [86, 81, 85, 86, 90, 86, 85, 81],
      [81, 76, 80, 81, 85, 81, 80, 76],
    ],
    density: 1,
  },
});
export function trackFor({ mode, section, won, lost }) {
  if (section) return "settings";
  if (won) return "victory";
  if (lost) return "rest";
  return (
    {
      classic: "lounge",
      daily: "daily",
      rush: "rush",
      precision: "precision",
      mystery: "mystery",
      portal: "portal",
      buddy: "buddy",
      lives: "lives",
    }[mode] || "lounge"
  );
}
export function cleanAudio(v) {
  const a = v && typeof v === "object" ? v : {};
  return {
    selection:
      a.selection === "auto" || Object.hasOwn(TRACKS, a.selection)
        ? a.selection
        : "auto",
    volume:
      typeof a.volume === "number" && Number.isFinite(a.volume)
        ? Math.max(0, Math.min(1, a.volume))
        : 0.45,
  };
}
