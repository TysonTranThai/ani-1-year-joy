import { HeartIcon } from "./icons";

function RoseDefs() {
  return (
    <defs>
      <g id="fh-petals-outer">
        <ellipse cx="0" cy="-26" rx="20" ry="25" />
        <ellipse cx="0" cy="-26" rx="20" ry="25" transform="rotate(72)" />
        <ellipse cx="0" cy="-26" rx="20" ry="25" transform="rotate(144)" />
        <ellipse cx="0" cy="-26" rx="20" ry="25" transform="rotate(216)" />
        <ellipse cx="0" cy="-26" rx="20" ry="25" transform="rotate(288)" />
      </g>
      <g id="fh-petals-inner">
        <ellipse cx="0" cy="-11" rx="12" ry="16" transform="rotate(36)" />
        <ellipse cx="0" cy="-11" rx="12" ry="16" transform="rotate(108)" />
        <ellipse cx="0" cy="-11" rx="12" ry="16" transform="rotate(180)" />
        <ellipse cx="0" cy="-11" rx="12" ry="16" transform="rotate(252)" />
        <ellipse cx="0" cy="-11" rx="12" ry="16" transform="rotate(324)" />
      </g>
      <path
        id="fh-spiral"
        d="M-9 -1 C-7 -11 7 -13 11 -3 C14 6 5 13 -4 10 C-2 5 4 4 5 -1 C5 -5 1 -7 -4 -4"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <g id="fh-rose-cream">
        <circle r="46" fill="#d8a596" />
        <use href="#fh-petals-outer" fill="#f0cdbf" />
        <use href="#fh-petals-inner" fill="#fff0e2" />
        <circle r="11" fill="#e6b9a8" />
        <use href="#fh-spiral" stroke="#b98577" />
      </g>
      <g id="fh-rose-blush">
        <circle r="46" fill="#cc7d94" />
        <use href="#fh-petals-outer" fill="#f1b3c4" />
        <use href="#fh-petals-inner" fill="#fbd3dd" />
        <circle r="11" fill="#e59bb0" />
        <use href="#fh-spiral" stroke="#b6657e" />
      </g>
      <g id="fh-rose-wine">
        <circle r="46" fill="#5a1028" />
        <use href="#fh-petals-outer" fill="#8c2041" />
        <use href="#fh-petals-inner" fill="#b23a5c" />
        <circle r="11" fill="#751a35" />
        <use href="#fh-spiral" stroke="#4d0c21" />
      </g>
      <g id="fh-rose-rose">
        <circle r="46" fill="#9c3154" />
        <use href="#fh-petals-outer" fill="#c5547a" />
        <use href="#fh-petals-inner" fill="#df7c9c" />
        <circle r="11" fill="#ae4568" />
        <use href="#fh-spiral" stroke="#822748" />
      </g>
      <path
        id="fh-leaf-shape"
        d="M0 0 C20 -22 60 -26 88 -4 C62 22 24 24 0 0Z"
      />
      <path
        id="fh-leaf-vein"
        d="M6 0 C30 -2 56 -2 80 -3"
        fill="none"
        stroke="#2f4030"
        strokeWidth="2"
        opacity="0.35"
      />
    </defs>
  );
}

const HEART_PATH =
  "M280 468 C164 392 52 302 52 180 C52 102 112 48 190 48 C232 48 266 70 280 102 C294 70 328 48 370 48 C448 48 508 102 508 180 C508 302 396 392 280 468 Z";

const BACK_LEAVES: Array<{ t: string; fill: string }> = [
  { t: "translate(84 98) rotate(-152) scale(1.05)", fill: "#62745a" },
  { t: "translate(130 50) rotate(-112) scale(.86)", fill: "#788b6c" },
  { t: "translate(392 42) rotate(-64) scale(.9)", fill: "#62745a" },
  { t: "translate(458 84) rotate(-28) scale(1.04)", fill: "#788b6c" },
  { t: "translate(514 156) rotate(-4) scale(.86)", fill: "#55674f" },
  { t: "translate(514 282) rotate(22) scale(.95)", fill: "#62745a" },
  { t: "translate(450 384) rotate(50) scale(.96)", fill: "#788b6c" },
  { t: "translate(350 442) rotate(70) scale(.86)", fill: "#55674f" },
  { t: "translate(210 444) rotate(112) scale(.88)", fill: "#62745a" },
  { t: "translate(122 406) rotate(134) scale(1)", fill: "#788b6c" },
  { t: "translate(50 302) rotate(164) scale(.92)", fill: "#55674f" },
  { t: "translate(46 200) rotate(-174) scale(.82)", fill: "#62745a" },
];

const FRONT_LEAVES: Array<{ t: string; fill: string }> = [
  { t: "translate(194 144) rotate(36) scale(.54)", fill: "#718468" },
  { t: "translate(368 144) rotate(146) scale(.54)", fill: "#586b51" },
  { t: "translate(116 258) rotate(18) scale(.5)", fill: "#586b51" },
  { t: "translate(444 258) rotate(162) scale(.5)", fill: "#718468" },
  { t: "translate(190 374) rotate(42) scale(.56)", fill: "#586b51" },
  { t: "translate(370 374) rotate(138) scale(.56)", fill: "#718468" },
  { t: "translate(262 418) rotate(-96) scale(.46)", fill: "#718468" },
  { t: "translate(296 418) rotate(-84) scale(.46)", fill: "#586b51" },
];

const SPARKLES: Array<{ x: number; y: number; s: number }> = [
  { x: 104, y: 150, s: 1.5 },
  { x: 458, y: 150, s: 1.2 },
  { x: 82, y: 330, s: 1.1 },
  { x: 492, y: 330, s: 1.3 },
  { x: 244, y: 72, s: 1.0 },
  { x: 326, y: 84, s: 0.85 },
  { x: 272, y: 492, s: 1.0 },
];

export default function FloralHeart({ date, caption }: { date: string; caption: string }) {
  return (
    <div className="floral-heart">
      <span className="floral-heart-halo" aria-hidden="true" />
      <div className="floral-heart-beat">
        <svg viewBox="0 0 560 520" className="floral-heart-svg" aria-hidden="true">
          <RoseDefs />
          <defs>
            <linearGradient id="fh-heart-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e786a6" />
              <stop offset="0.5" stopColor="#c2527a" />
              <stop offset="1" stopColor="#8c264e" />
            </linearGradient>
            <radialGradient id="fh-heart-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffb8cf" stopOpacity="0.34" />
              <stop offset="0.6" stopColor="#e99bb8" stopOpacity="0.14" />
              <stop offset="1" stopColor="#e99bb8" stopOpacity="0" />
            </radialGradient>
            <filter id="fh-heart-shadow" x="-25%" y="-25%" width="150%" height="160%">
              <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#18030a" floodOpacity="0.52" />
            </filter>
            <filter id="fh-petal-shadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#20050d" floodOpacity="0.45" />
            </filter>
            <path
              id="fh-star"
              d="M0 -10 C1.2 -3 2.4 -1.6 10 0 C2.4 1.6 1.2 3 0 10 C-1.2 3 -2.4 1.6 -10 0 C-2.4 -1.6 -1.2 -3 0 -10Z"
            />
          </defs>

          <ellipse cx="280" cy="258" rx="264" ry="246" fill="url(#fh-heart-glow)" />

          <g filter="url(#fh-heart-shadow)">
            <g opacity="0.95">
              {BACK_LEAVES.map((leaf, index) => (
                <use key={index} href="#fh-leaf-shape" fill={leaf.fill} transform={leaf.t} />
              ))}
            </g>

            <path
              d={HEART_PATH}
              fill="url(#fh-heart-fill)"
              stroke="#ffe5d4"
              strokeWidth="2.6"
            />
            <path
              d={HEART_PATH}
              fill="none"
              stroke="#fff0e6"
              strokeWidth="1.4"
              strokeDasharray="3 8"
              strokeLinecap="round"
              opacity="0.5"
              transform="translate(280 258) scale(0.91) translate(-280 -258)"
            />
          </g>

          <g className="fh-sparkles">
            {SPARKLES.map((sparkle, index) => (
              <use
                key={index}
                href="#fh-star"
                fill="#ffe6d4"
                transform={`translate(${sparkle.x} ${sparkle.y}) scale(${sparkle.s})`}
                opacity="0.9"
              />
            ))}
          </g>

          <g filter="url(#fh-petal-shadow)">
            {FRONT_LEAVES.map((leaf, index) => (
              <g key={index} transform={leaf.t}>
                <use href="#fh-leaf-shape" fill={leaf.fill} />
                <use href="#fh-leaf-vein" />
              </g>
            ))}

            <use href="#fh-rose-blush" transform="translate(154 114) scale(1.04)" />
            <use href="#fh-rose-cream" transform="translate(406 112) scale(1.04)" />
            <use href="#fh-rose-wine" transform="translate(78 216) scale(.84)" />
            <use href="#fh-rose-wine" transform="translate(482 216) scale(.84)" />
            <use href="#fh-rose-cream" transform="translate(156 342) scale(.9)" />
            <use href="#fh-rose-blush" transform="translate(404 342) scale(.9)" />
            <use href="#fh-rose-rose" transform="translate(280 466) scale(.98)" />
            <use href="#fh-rose-rose" transform="translate(280 78) scale(.56)" />
            <use href="#fh-rose-cream" transform="translate(220 252) scale(.38)" />
            <use href="#fh-rose-rose" transform="translate(340 252) scale(.38)" />
          </g>

          <g fill="#fff1e6" opacity="0.82">
            <circle cx="112" cy="268" r="3" />
            <circle cx="448" cy="268" r="3" />
            <circle cx="280" cy="430" r="2.6" />
            <circle cx="212" cy="112" r="2.4" />
            <circle cx="348" cy="112" r="2.4" />
          </g>
        </svg>

        <div className="floral-heart-center">
          <span className="floral-date-caption">{caption}</span>
          <strong className="floral-date">{date}</strong>
          <span className="floral-date-rule" aria-hidden="true">
            <span />
            <HeartIcon />
            <span />
          </span>
        </div>
      </div>

      <span className="floral-spark floral-spark--one" aria-hidden="true">
        ✦
      </span>
      <span className="floral-spark floral-spark--two" aria-hidden="true">
        ✦
      </span>
      <span className="floral-spark floral-spark--three" aria-hidden="true">
        ✧
      </span>
    </div>
  );
}
