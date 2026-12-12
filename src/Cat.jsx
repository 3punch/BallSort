import React from "react";
export const breeds = [
  "Midnight",
  "Snowball",
  "Ginger",
  "Silver tabby",
  "Siamese",
  "Tuxedo",
  "Patch",
  "Calico",
];
const coats = [
  "#24212d",
  "#fff5df",
  "#e99636",
  "#a9b4bb",
  "#eed3a1",
  "#24212d",
  "#fff5df",
  "#fff0d4",
];
function Cat({ kind }) {
  const dark = kind === 0 || kind === 5;
  return (
    <svg className="cat-portrait" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M8 27 6 5Q7 1 12 5L25 14Q32 11 39 14L52 5Q57 1 58 6L56 28Q63 52 48 58Q32 65 16 58Q1 51 8 27Z"
        fill={coats[kind]}
        stroke={dark ? "#8a7f9b" : "#442b3644"}
        strokeWidth="1.4"
      />
      <path
        d="m11 10 2 15 9-8ZM53 10l-2 15-9-8Z"
        fill={kind === 4 ? "#614334" : "#df9b95"}
        opacity=".85"
      />
      {kind === 4 && (
        <path d="M13 32q19-23 38 0l-3 18q-16 17-32 0Z" fill="#624535" />
      )}
      {(kind === 2 || kind === 3) && (
        <g fill={kind === 2 ? "#9b4c20" : "#4b5963"}>
          <path d="m23 14 3 16 5-16m2 0 5 16 3-16M7 33l13 4-12 4m48-8-13 4 12 4M10 46l11-1-7 7m40-6-11-1 7 7" />
        </g>
      )}
      {kind === 5 && (
        <path
          d="m32 19-7 18q-12 2-11 11 3 14 18 12 15 2 18-12 1-9-11-11Z"
          fill="#fff5df"
        />
      )}
      {kind === 6 && (
        <path d="M8 27 6 5q8-8 20 10l3 20q-8 14-21 5Z" fill="#302b34" />
      )}
      {kind === 7 && (
        <>
          <path d="M8 27 6 5q8-8 20 10l2 17q-12 10-20 5Z" fill="#df8731" />
          <path d="M39 14 52 5q8-4 6 10l-2 22q-15 4-19-9Z" fill="#322a30" />
        </>
      )}
      <g
        fill={dark || kind === 4 ? "#dfcb74" : "#4a6b51"}
        stroke="#201c26"
        strokeWidth="1.2"
      >
        <ellipse cx="21" cy="36" rx="5" ry="5.5" />
        <ellipse cx="43" cy="36" rx="5" ry="5.5" />
      </g>
      <path d="M21 32v8m22-8v8" stroke="#161722" strokeWidth="2" />
      <g fill="#fff">
        <circle cx="19.5" cy="34" r="1.5" />
        <circle cx="41.5" cy="34" r="1.5" />
      </g>
      <ellipse
        cx="32"
        cy="48"
        rx="12"
        ry="7"
        fill={dark ? "#6e6276" : "#fff8ec"}
        opacity=".7"
      />
      <path d="M28 44q4-3 8 0l-4 4Z" fill="#c17d80" />
      <path
        d="M32 48v2q-4 5-7 0m7 0q4 5 7 0"
        fill="none"
        stroke={dark ? "#f9e1d8" : "#56383e"}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="m5 42 13 2M4 48l14-1m41-5-13 2m14 4-14-1"
        stroke={dark ? "#d9c6dd" : "#765c60"}
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M17 25q4-3 8-2m14 0q4-1 8 2"
        stroke="#ffffff50"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}

export default React.memo(Cat);
