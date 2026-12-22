// @ts-check
export const TOTAL_LEVELS = 1000;
export const CHAPTER_SIZE = 50;
/** @param {number} level */
export function chapterFor(level) {
  return Math.floor(
    (Math.max(1, Math.min(TOTAL_LEVELS, level)) - 1) / CHAPTER_SIZE,
  );
}
/** @param {number} chapter */
export function chapterLevels(chapter) {
  const start =
    Math.max(
      0,
      Math.min(TOTAL_LEVELS / CHAPTER_SIZE - 1, Math.floor(chapter)),
    ) *
      CHAPTER_SIZE +
    1;
  return Array.from(
    { length: Math.min(CHAPTER_SIZE, TOTAL_LEVELS - start + 1) },
    (_, i) => start + i,
  );
}
