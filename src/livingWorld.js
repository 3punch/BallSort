// @ts-check
/** @typedef {{night: boolean, owned: string[]}} Island */
import { isCompleteTube } from "./game/rules.js";
import { cleanRecords } from "./progress.js";
import { TOTAL_LEVELS } from "./catalog.js";

export const ELEMENTS = [
  { name: "Starlight", breed: "Midnight", color: "#d5b7ff" },
  { name: "Clouds", breed: "Snowball", color: "#f4efff" },
  { name: "Sunshine", breed: "Ginger", color: "#ffd47f" },
  { name: "River", breed: "Silver tabby", color: "#8cdaef" },
  { name: "Woodland", breed: "Siamese", color: "#a9d9a4" },
  { name: "Forest spirit", breed: "Tuxedo", color: "#cbb1f5" },
  { name: "Wildflowers", breed: "Patch", color: "#f4aabf" },
  { name: "Butterflies", breed: "Calico", color: "#edb889" },
];
export const DECORATIONS = [
  { id: "fern", name: "Rare fern", cost: 4, icon: "🌿" },
  { id: "cottage", name: "Moon cottage", cost: 6, icon: "🏡" },
  { id: "pond", name: "Crystal pond", cost: 8, icon: "💧" },
  { id: "friend", name: "Fox friend", cost: 10, icon: "🦊" },
  { id: "lantern", name: "Wish lanterns", cost: 12, icon: "🏮" },
];

/** @param {import("./game/rules.js").Board} board */
export function restoredElements(board) {
  return [...new Set(board.filter(isCompleteTube).map((tube) => tube[0]))].sort(
    (a, b) => a - b,
  );
}

// One reward per campaign level, regardless of replay/mode. Improving stars
// earns only the difference. Daily puzzles have one reward per date.
/** @param {unknown} rawRecords */
export function earnedDewdrops(rawRecords) {
  const wins = new Map();
  for (const [key, record] of Object.entries(cleanRecords(rawRecords))) {
    const [mode, seed] = key.split(":");
    if (mode !== "daily" && (+seed < 1 || +seed > TOTAL_LEVELS)) continue;
    if (mode === "daily") {
      const parsed = new Date(seed + "T00:00:00Z");
      if (
        !Number.isFinite(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== seed
      )
        continue;
    }
    const identity = mode === "daily" ? key : `level:${+seed}`;
    wins.set(identity, Math.max(wins.get(identity) || 0, 3 + record.stars));
  }
  return [...wins.values()].reduce((sum, n) => sum + n, 0);
}
/** @param {unknown} raw @returns {Island} */
export function cleanIsland(raw) {
  const value = /** @type {{night?: unknown, owned?: unknown}} */ (
    raw && typeof raw === "object" ? raw : {}
  );
  return {
    night: value.night !== false,
    owned: Array.isArray(value.owned)
      ? [
          ...new Set(
            value.owned.filter((id) => DECORATIONS.some((d) => d.id === id)),
          ),
        ]
      : [],
  };
}
/** @param {unknown} raw @param {unknown} records */
export function islandWallet(raw, records) {
  const island = cleanIsland(raw),
    earned = earnedDewdrops(records);
  let spent = 0;
  // Reconcile against real local win records; never trust a stored balance.
  const owned = island.owned.filter((id) => {
    const item = DECORATIONS.find((d) => d.id === id);
    if (!item || spent + item.cost > earned) return false;
    spent += item.cost;
    return true;
  });
  return { ...island, owned, earned, balance: earned - spent };
}
/** @param {unknown} raw @param {string} id @param {unknown} records @returns {Island} */
export function buyDecoration(raw, id, records) {
  const wallet = islandWallet(raw, records),
    item = DECORATIONS.find((d) => d.id === id);
  if (!item || wallet.owned.includes(id) || wallet.balance < item.cost)
    return { night: wallet.night, owned: wallet.owned };
  return { night: wallet.night, owned: [...wallet.owned, id] };
}
