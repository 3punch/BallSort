import React from "react";
import Cat from "./Cat";

function LoungeScene() {
  return (
    <div className="lounge-scene" aria-hidden="true">
      <svg className="scene-window" viewBox="0 0 340 235" fill="none">
        <defs>
          <linearGradient
            id="scene-sky"
            x1="170"
            y1="0"
            x2="170"
            y2="235"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#9b77c2" stopOpacity=".38" />
            <stop offset="1" stopColor="#48345d" stopOpacity=".12" />
          </linearGradient>
          <linearGradient
            id="scene-moon"
            x1="160"
            y1="24"
            x2="210"
            y2="96"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffefd0" />
            <stop offset="1" stopColor="#dfbb8d" />
          </linearGradient>
        </defs>
        <path
          d="M59 201V111a111 111 0 0 1 222 0v90"
          fill="url(#scene-sky)"
          stroke="#c3a2e0"
          strokeOpacity=".24"
        />
        <path
          d="M70 201v-90a100 100 0 0 1 200 0v90M170 10v173M66 113h208"
          stroke="#c3a2e0"
          strokeOpacity=".14"
        />
        <circle cx="210" cy="65" r="34" fill="#f3d4a1" fillOpacity=".04" />
        <circle cx="210" cy="65" r="28" fill="#f3d4a1" fillOpacity=".06" />
        <path
          d="M223 42a24 24 0 1 0 9 35 26 26 0 0 1-9-35Z"
          fill="url(#scene-moon)"
        />
        <path
          d="m107 55 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM254 98l2 4 4 2-4 2-2 4-2-4-4-2 4-2ZM83 133l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"
          fill="#dac1ed"
        />
        <g fill="#d5b8ef" opacity=".65">
          <circle cx="142" cy="37" r="1.5" />
          <circle cx="130" cy="99" r="1" />
          <circle cx="248" cy="145" r="1.5" />
          <circle cx="192" cy="124" r="1" />
          <circle cx="94" cy="94" r="1.5" />
        </g>
        <ellipse
          cx="170"
          cy="207"
          rx="139"
          ry="16"
          fill="#0d0819"
          fillOpacity=".25"
        />
        <path d="M29 194q141-15 282 0l-15 12H44Z" fill="#89709f" />
        <path d="M44 206h252v7H44Z" fill="#4f3b63" />
        <path d="M43 194q127-12 253-1" stroke="#c6a5dc" strokeOpacity=".5" />
        <path
          d="M47 190q-25-24-17-40 16 9 17 40m0 0q-10-44 5-58 13 21-5 58m0 0q5-30 22-29 0 20-22 29"
          fill="#9dabc0"
          fillOpacity=".5"
        />
        <path d="M35 181h25l-4 22H39Z" fill="#b894b0" />
        <path
          d="M288 186h16v15h-16Zm16 3h3a5 5 0 0 1 0 9h-3"
          stroke="#e5c5a1"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M291 179q-4-6 1-9m7 9q-4-6 1-9"
          stroke="#e5c5a1"
          strokeOpacity=".4"
          strokeLinecap="round"
        />
      </svg>
      <div className="scene-cat scene-cat-left">
        <Cat kind={2} />
      </div>
      <div className="scene-cat scene-cat-middle">
        <Cat kind={5} />
      </div>
      <div className="scene-cat scene-cat-right">
        <Cat kind={7} />
      </div>
      <span className="scene-bubble">a little company ♡</span>
      <span className="scene-spark spark-a">✧</span>
      <span className="scene-spark spark-b">✦</span>
    </div>
  );
}

export default React.memo(LoungeScene);
