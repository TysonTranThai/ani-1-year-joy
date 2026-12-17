"use client";

import { useId } from "react";

type SeaLionVariant = "letter" | "album" | "surprise" | "finale";

interface SeaLionProps {
  variant?: SeaLionVariant;
  className?: string;
}

/**
 * Joy's little sea lion mascot. One drawing, four poses, so she looks like
 * the same character on every page of the scrapbook.
 */
export default function SeaLion({ variant = "letter", className = "" }: SeaLionProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "") || "sealion";
  return (
    <svg
      viewBox="0 0 260 250"
      className={`sealion ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`sl-fur-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe0d0" />
          <stop offset="1" stopColor="#eeb49b" />
        </linearGradient>
        <linearGradient id={`sl-head-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde7d9" />
          <stop offset="1" stopColor="#f5c6b0" />
        </linearGradient>
        <linearGradient id={`sl-heart-pink-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6a3bd" />
          <stop offset="1" stopColor="#cf4b78" />
        </linearGradient>
        <linearGradient id={`sl-ribbon-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d85a83" />
          <stop offset="1" stopColor="#a83058" />
        </linearGradient>
      </defs>

      {/* soft shadow */}
      <ellipse cx="130" cy="232" rx="78" ry="11" fill="#7a2645" opacity="0.14" />

      {/* tail flippers */}
      <g fill="#eab099" stroke="#8f4a55" strokeWidth="3" strokeLinejoin="round">
        <path d="M84 214 C58 219 30 211 16 196 C32 192 52 197 68 207 C60 194 56 184 62 174 C79 182 90 197 94 212 Z" />
        <path d="M176 214 C202 219 230 211 244 196 C228 192 208 197 192 207 C200 194 204 184 198 174 C181 182 170 197 166 212 Z" />
      </g>

      {/* body */}
      <path
        d="M130 108 C172 108 199 140 203 180 C207 215 174 233 130 233 C86 233 53 215 57 180 C61 140 88 108 130 108 Z"
        fill={`url(#sl-fur-${uid})`}
        stroke="#8f4a55"
        strokeWidth="3.2"
      />
      <path
        d="M130 138 C154 138 174 159 174 189 C174 215 154 231 130 231 C106 231 86 215 86 189 C86 159 106 138 130 138 Z"
        fill="#fff5ee"
        opacity="0.92"
      />

      {/* head */}
      <ellipse
        cx="130"
        cy="92"
        rx="66"
        ry="60"
        fill={`url(#sl-head-${uid})`}
        stroke="#8f4a55"
        strokeWidth="3.2"
      />
      <ellipse cx="98" cy="51" rx="17" ry="6" fill="#ffffff" opacity="0.35" transform="rotate(-16 98 51)" />

      {/* little external ear flaps — the sea lion signature */}
      <g fill="#f2b79f" stroke="#8f4a55" strokeWidth="3" strokeLinejoin="round">
        <path d="M69 52 C52 45 38 58 44 77 C49 91 65 95 77 84 C68 76 67 63 69 52 Z" />
        <path d="M191 52 C208 45 222 58 216 77 C211 91 195 95 183 84 C192 76 193 63 191 52 Z" />
      </g>
      <g fill="none" stroke="#c98283" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M58 59 C52 64 52 74 58 81" />
        <path d="M202 59 C208 64 208 74 202 81" />
      </g>

      {/* face */}
      <g>
        <circle cx="101" cy="84" r="10" fill="#3c1923" />
        <circle cx="159" cy="84" r="10" fill="#3c1923" />
        <circle cx="98" cy="80.5" r="3.4" fill="#ffffff" />
        <circle cx="156" cy="80.5" r="3.4" fill="#ffffff" />
        <circle cx="104.5" cy="87.5" r="1.6" fill="#ffffff" opacity="0.8" />
        <circle cx="162.5" cy="87.5" r="1.6" fill="#ffffff" opacity="0.8" />
        <ellipse cx="84" cy="107" rx="13" ry="7.5" fill="#ef8aa6" opacity="0.5" />
        <ellipse cx="176" cy="107" rx="13" ry="7.5" fill="#ef8aa6" opacity="0.5" />
      </g>

      <ellipse cx="130" cy="113" rx="33" ry="23" fill="#fff7f1" />
      <path
        d="M130 92 C137 92 141.5 98 137.5 103.5 C134 107.5 126 107.5 122.5 103.5 C118.5 98 123 92 130 92 Z"
        fill="#6b293a"
      />
      <ellipse cx="133.5" cy="96" rx="3.2" ry="1.8" fill="#ffffff" opacity="0.5" />
      <g fill="none" stroke="#7d3b46" strokeWidth="2.6" strokeLinecap="round">
        <path d="M130 106 V112" />
        <path d="M130 112 C124 120 112 120 106 112" />
        <path d="M130 112 C136 120 148 120 154 112" />
      </g>
      <g fill="none" stroke="#b76e7a" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
        <path d="M104 113 L72 105" />
        <path d="M103 117 L70 117" />
        <path d="M105 121 L75 128" />
        <path d="M156 113 L188 105" />
        <path d="M157 117 L190 117" />
        <path d="M155 121 L185 128" />
      </g>
      <g fill="#b76e7a" opacity="0.7">
        <circle cx="98" cy="116" r="1.2" />
        <circle cx="94" cy="121" r="1.2" />
        <circle cx="162" cy="116" r="1.2" />
        <circle cx="166" cy="121" r="1.2" />
      </g>
      <path d="M121 33 C125 24 135 23 140 31" fill="none" stroke="#c17f82" strokeWidth="2.4" strokeLinecap="round" />

      {/* side flippers, ready to hold a little something */}
      <path
        d="M74 150 C54 160 49 184 65 197 C80 206 96 195 93 177 C91 166 85 157 79 153 Z"
        fill={`url(#sl-fur-${uid})`}
        stroke="#8f4a55"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M186 150 C206 160 211 184 195 197 C180 206 164 195 167 177 C169 166 175 157 181 153 Z"
        fill={`url(#sl-fur-${uid})`}
        stroke="#8f4a55"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {variant === "letter" ? (
        <g>
          <g transform="rotate(-4 130 180)">
            <rect x="82" y="144" width="96" height="70" rx="6" fill="#fffaf5" stroke="#b36b79" strokeWidth="2.6" />
            <path d="M85 148 L130 181 L175 148" fill="none" stroke="#d99aab" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M85 210 L116 183 M175 210 L144 183" fill="none" stroke="#e3b2bf" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="130" cy="180" r="11.5" fill="#c74268" stroke="#fff3e9" strokeWidth="1.8" />
            <path
              d="M130 186.5 C125.2 183.2 122.4 180.4 122.4 177 C122.4 174.2 124.6 172.2 127.2 172.2 C128.6 172.2 129.6 172.9 130 173.9 C130.4 172.9 131.4 172.2 132.8 172.2 C135.4 172.2 137.6 174.2 137.6 177 C137.6 180.4 134.8 183.2 130 186.5 Z"
              fill="#fff5ed"
            />
          </g>
          <ellipse cx="84" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(-22 84 181)" />
          <ellipse cx="176" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(22 176 181)" />
        </g>
      ) : null}

      {variant === "album" ? (
        <g>
          <g transform="rotate(3 130 180)">
            <rect x="82" y="146" width="96" height="68" rx="7" fill="#d9648c" stroke="#8f3b58" strokeWidth="2.4" />
            <rect x="82" y="146" width="15" height="68" rx="5" fill="#b3476c" />
            <rect x="170" y="151" width="6" height="58" rx="2" fill="#fff3ec" />
            <path d="M123 166 C129 161 137 164 138 170 C139 176 133 181 127 185 C121 180 114 175 114 169 C114 163 120 161 123 166 Z" fill="#fff4ee" transform="rotate(8 127 174)" />
            <rect x="110" y="196" width="42" height="3.4" rx="1.7" fill="#ffe3ec" opacity="0.75" />
            <rect x="120" y="204" width="22" height="3" rx="1.5" fill="#ffe3ec" opacity="0.55" />
          </g>
          <ellipse cx="84" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(-22 84 181)" />
          <ellipse cx="176" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(22 176 181)" />
        </g>
      ) : null}

      {variant === "surprise" ? (
        <g>
          <rect x="88" y="152" width="84" height="64" rx="7" fill="#f6b7ca" stroke="#a64667" strokeWidth="2.4" />
          <rect x="81" y="141" width="98" height="24" rx="6" fill="#f2a0ba" stroke="#a64667" strokeWidth="2.4" />
          <rect x="121" y="141" width="18" height="75" fill={`url(#sl-ribbon-${uid})`} />
          <rect x="81" y="167" width="98" height="13" fill={`url(#sl-ribbon-${uid})`} />
          <path d="M130 141 C118 125 103 124 102 134 C101 142 117 146 130 141 Z" fill={`url(#sl-ribbon-${uid})`} stroke="#8f3253" strokeWidth="2" />
          <path d="M130 141 C142 125 157 124 158 134 C159 142 143 146 130 141 Z" fill={`url(#sl-ribbon-${uid})`} stroke="#8f3253" strokeWidth="2" />
          <circle cx="130" cy="141" r="7" fill="#c94b74" stroke="#8f3253" strokeWidth="2" />
          <ellipse cx="84" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(-22 84 181)" />
          <ellipse cx="176" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(22 176 181)" />
        </g>
      ) : null}

      {variant === "finale" ? (
        <g>
          <path
            d="M130 210 C104 192 84 174 84 154 C84 139 96 130 110 130 C120 130 127 136 130 143 C133 136 140 130 150 130 C164 130 176 139 176 154 C176 174 156 192 130 210 Z"
            fill={`url(#sl-heart-pink-${uid})`}
            stroke="#fff3e9"
            strokeWidth="2.8"
          />
          <path d="M104 148 C108 142 117 141 122 145" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          <ellipse cx="84" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(-22 84 181)" />
          <ellipse cx="176" cy="181" rx="15" ry="11" fill="#f7cbb8" stroke="#8f4a55" strokeWidth="2.6" transform="rotate(22 176 181)" />

          {/* flower crown */}
          <g>
            <g transform="translate(100 48)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-11" rx="7.5" ry="10" fill="#fff1e4" stroke="#c78492" strokeWidth="1.4" transform={`rotate(${angle})`} />
              ))}
              <circle r="5.5" fill="#e9b977" />
            </g>
            <g transform="translate(160 48)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-11" rx="7.5" ry="10" fill="#f7aec4" stroke="#b45a78" strokeWidth="1.4" transform={`rotate(${angle})`} />
              ))}
              <circle r="5.5" fill="#e9b977" />
            </g>
            <g transform="translate(130 38)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-12" rx="8.5" ry="11" fill="#c94771" stroke="#8f2c4f" strokeWidth="1.4" transform={`rotate(${angle})`} />
              ))}
              <circle r="6" fill="#f8dfb6" />
            </g>
            <path d="M84 56 C76 50 70 46 64 46 C68 54 74 60 84 62 Z" fill="#9aac90" stroke="#63755d" strokeWidth="1.4" />
            <path d="M176 56 C184 50 190 46 196 46 C192 54 186 60 176 62 Z" fill="#9aac90" stroke="#63755d" strokeWidth="1.4" />
          </g>
        </g>
      ) : null}

      {/* tiny sticker sparkles and hearts */}
      <g fill="#d45780" opacity="0.85">
        <path d="M226 94 C221 90 218 87 218 83 C218 80 220 78 223 78 C225 78 226 79 227 81 C228 79 229 78 231 78 C234 78 236 80 236 83 C236 87 233 90 228 94 Z" transform="translate(-4 2) rotate(12 227 86)" />
        <path d="M42 140 C38.5 137.2 36 134.8 36 131.8 C36 129.5 37.6 128 39.8 128 C41.3 128 42.2 128.8 42.7 130 C43.2 128.8 44.1 128 45.6 128 C47.8 128 49.4 129.5 49.4 131.8 C49.4 134.8 46.9 137.2 43.4 140 Z" opacity="0.7" />
      </g>
      <g fill="#e0b265">
        <path d="M32 62 L35.5 72 L45.5 75.5 L35.5 79 L32 89 L28.5 79 L18.5 75.5 L28.5 72 Z" opacity="0.9" />
        <path d="M223 44 L225.6 51.4 L233 54 L225.6 56.6 L223 64 L220.4 56.6 L213 54 L220.4 51.4 Z" opacity="0.85" />
      </g>
    </svg>
  );
}
