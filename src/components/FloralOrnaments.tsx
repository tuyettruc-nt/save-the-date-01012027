interface FloralClusterProps {
  className?: string;
}

/**
 * Vintage velvet crimson rose, ivory blossom & sage-olive botanical SVG cluster
 * crafted for the left and right borders of the invitation card.
 */
export function FloralClusterLeft({ className = '' }: FloralClusterProps) {
  return (
    <svg
      viewBox="0 0 180 280"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="crimsonRoseGradL" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#8E2230" />
          <stop offset="55%" stopColor="#5E0D17" />
          <stop offset="100%" stopColor="#3B060D" />
        </radialGradient>
        <radialGradient id="ivoryRoseGradL" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFBF4" />
          <stop offset="65%" stopColor="#EADBC5" />
          <stop offset="100%" stopColor="#CBB494" />
        </radialGradient>
      </defs>

      {/* Main arching stems */}
      <path
        d="M8 140 C38 96, 66 56, 108 18"
        stroke="#6B4C3B"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M14 148 C48 118, 72 95, 96 76"
        stroke="#6B4C3B"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M6 168 C32 195, 50 220, 62 250"
        stroke="#6B4C3B"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Sage-olive leaves along upper stem */}
      <path
        d="M78 46 C64 40, 56 32, 62 22 C72 28, 78 36, 78 46Z"
        fill="#757D5D"
        opacity="0.85"
      />
      <path
        d="M90 36 C100 32, 110 34, 114 42 C104 45, 95 43, 90 36Z"
        fill="#8A9270"
        opacity="0.8"
      />
      <path
        d="M62 66 C48 60, 40 50, 46 40 C56 46, 62 56, 62 66Z"
        fill="#61694B"
        opacity="0.85"
      />
      <path
        d="M52 104 C68 96, 82 96, 90 106 C76 114, 62 112, 52 104Z"
        fill="#7A8261"
        opacity="0.85"
      />
      <path
        d="M42 184 C58 180, 72 186, 76 196 C62 200, 48 194, 42 184Z"
        fill="#6A7252"
        opacity="0.85"
      />
      <path
        d="M28 214 C16 222, 14 234, 22 242 C32 234, 34 224, 28 214Z"
        fill="#7E8666"
        opacity="0.82"
      />

      {/* Tiny berry buds along top spray */}
      <circle cx="108" cy="18" r="2.2" fill="#5E0D17" opacity="0.8" />
      <circle cx="96" cy="24" r="1.8" fill="#7D2631" opacity="0.75" />
      <circle cx="102" cy="30" r="1.6" fill="#C9A878" opacity="0.85" />
      <circle cx="88" cy="48" r="2" fill="#5E0D17" opacity="0.75" />
      <circle cx="94" cy="76" r="2.1" fill="#8E2230" opacity="0.75" />
      <circle cx="62" cy="250" r="2" fill="#5E0D17" opacity="0.7" />

      {/* Ivory Blossom (upper-mid) */}
      <g transform="translate(64, 128)">
        <ellipse cx="-10" cy="-6" rx="11" ry="9" fill="url(#ivoryRoseGradL)" />
        <ellipse cx="10" cy="-7" rx="11" ry="9" fill="url(#ivoryRoseGradL)" />
        <ellipse cx="-8" cy="8" rx="10" ry="9" fill="url(#ivoryRoseGradL)" />
        <ellipse cx="9" cy="8" rx="10" ry="9" fill="url(#ivoryRoseGradL)" />
        <circle cx="0" cy="0" r="9" fill="#E3CFAF" />
        <path
          d="M-5 -2 C-2 -6, 4 -5, 5 -1 C5 4, -3 6, -5 1"
          stroke="#A88A62"
          strokeWidth="1"
          fill="none"
        />
        <circle cx="0" cy="0" r="2.2" fill="#9E7E54" />
      </g>

      {/* Main Velvet Burgundy Rose (left-center) */}
      <g transform="translate(26, 152)">
        <ellipse cx="-14" cy="-12" rx="16" ry="13" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="14" cy="-12" rx="16" ry="13" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="-16" cy="10" rx="16" ry="14" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="14" cy="12" rx="16" ry="13" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="0" cy="-16" rx="14" ry="11" fill="#6F131F" />
        <circle cx="0" cy="0" r="14" fill="#540A13" />
        <path
          d="M-8 -4 C-4 -10, 6 -10, 9 -3 C11 4, 3 10, -4 8 C-9 6, -10 -1, -5 -4"
          stroke="#9E3B47"
          strokeWidth="1"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M-4 0 C-2 -4, 4 -4, 4 0 C4 4, -2 5, -3 1"
          stroke="#B4525E"
          strokeWidth="0.9"
          fill="none"
          opacity="0.75"
        />
        <circle cx="0" cy="0" r="3" fill="#2E0308" />
      </g>

      {/* Lower Crimson Rose */}
      <g transform="translate(18, 206)">
        <ellipse cx="-11" cy="-8" rx="12" ry="10" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="10" cy="-8" rx="12" ry="10" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="-10" cy="9" rx="12" ry="10" fill="url(#crimsonRoseGradL)" />
        <ellipse cx="10" cy="9" rx="12" ry="10" fill="url(#crimsonRoseGradL)" />
        <circle cx="0" cy="0" r="10" fill="#4D0911" />
        <path
          d="M-5 -2 C-2 -6, 4 -6, 5 -1 C5 4, -2 6, -5 2"
          stroke="#9B3945"
          strokeWidth="0.9"
          fill="none"
          opacity="0.7"
        />
      </g>

      {/* Small Ivory Blossom Accent (lower-mid) */}
      <g transform="translate(52, 204) scale(0.72)">
        <ellipse cx="-9" cy="-5" rx="10" ry="8" fill="url(#ivoryRoseGradL)" />
        <ellipse cx="9" cy="-5" rx="10" ry="8" fill="url(#ivoryRoseGradL)" />
        <ellipse cx="0" cy="8" rx="10" ry="8" fill="url(#ivoryRoseGradL)" />
        <circle cx="0" cy="0" r="6" fill="#D9C19E" />
      </g>
    </svg>
  );
}

export function FloralClusterRight({ className = '' }: FloralClusterProps) {
  return (
    <svg
      viewBox="0 0 180 280"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="crimsonRoseGradR" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#8E2230" />
          <stop offset="55%" stopColor="#5E0D17" />
          <stop offset="100%" stopColor="#3B060D" />
        </radialGradient>
        <radialGradient id="ivoryRoseGradR" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFBF4" />
          <stop offset="65%" stopColor="#EADBC5" />
          <stop offset="100%" stopColor="#CBB494" />
        </radialGradient>
      </defs>
      <g transform="translate(180, 0) scale(-1, 1)">

        {/* Stems */}
        <path
          d="M8 140 C38 96, 66 56, 108 18"
          stroke="#6B4C3B"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M14 148 C48 118, 72 95, 96 76"
          stroke="#6B4C3B"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M6 168 C32 195, 50 220, 62 250"
          stroke="#6B4C3B"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Leaves */}
        <path
          d="M78 46 C64 40, 56 32, 62 22 C72 28, 78 36, 78 46Z"
          fill="#757D5D"
          opacity="0.85"
        />
        <path
          d="M90 36 C100 32, 110 34, 114 42 C104 45, 95 43, 90 36Z"
          fill="#8A9270"
          opacity="0.8"
        />
        <path
          d="M62 66 C48 60, 40 50, 46 40 C56 46, 62 56, 62 66Z"
          fill="#61694B"
          opacity="0.85"
        />
        <path
          d="M52 104 C68 96, 82 96, 90 106 C76 114, 62 112, 52 104Z"
          fill="#7A8261"
          opacity="0.85"
        />
        <path
          d="M42 184 C58 180, 72 186, 76 196 C62 200, 48 194, 42 184Z"
          fill="#6A7252"
          opacity="0.85"
        />
        <path
          d="M28 214 C16 222, 14 234, 22 242 C32 234, 34 224, 28 214Z"
          fill="#7E8666"
          opacity="0.82"
        />

        {/* Buds */}
        <circle cx="108" cy="18" r="2.2" fill="#5E0D17" opacity="0.8" />
        <circle cx="96" cy="24" r="1.8" fill="#7D2631" opacity="0.75" />
        <circle cx="102" cy="30" r="1.6" fill="#C9A878" opacity="0.85" />
        <circle cx="88" cy="48" r="2" fill="#5E0D17" opacity="0.75" />
        <circle cx="62" cy="250" r="2" fill="#5E0D17" opacity="0.7" />

        {/* Ivory Blossom */}
        <g transform="translate(64, 134)">
          <ellipse cx="-10" cy="-6" rx="11" ry="9" fill="url(#ivoryRoseGradR)" />
          <ellipse cx="10" cy="-7" rx="11" ry="9" fill="url(#ivoryRoseGradR)" />
          <ellipse cx="-8" cy="8" rx="10" ry="9" fill="url(#ivoryRoseGradR)" />
          <ellipse cx="9" cy="8" rx="10" ry="9" fill="url(#ivoryRoseGradR)" />
          <circle cx="0" cy="0" r="9" fill="#E3CFAF" />
          <circle cx="0" cy="0" r="2.2" fill="#9E7E54" />
        </g>

        {/* Main Velvet Rose */}
        <g transform="translate(26, 158)">
          <ellipse cx="-14" cy="-12" rx="16" ry="13" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="14" cy="-12" rx="16" ry="13" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="-16" cy="10" rx="16" ry="14" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="14" cy="12" rx="16" ry="13" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="0" cy="-16" rx="14" ry="11" fill="#6F131F" />
          <circle cx="0" cy="0" r="14" fill="#540A13" />
          <path
            d="M-8 -4 C-4 -10, 6 -10, 9 -3 C11 4, 3 10, -4 8 C-9 6, -10 -1, -5 -4"
            stroke="#9E3B47"
            strokeWidth="1"
            fill="none"
            opacity="0.7"
          />
          <circle cx="0" cy="0" r="3" fill="#2E0308" />
        </g>

        {/* Lower Crimson Rose */}
        <g transform="translate(20, 212)">
          <ellipse cx="-11" cy="-8" rx="12" ry="10" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="10" cy="-8" rx="12" ry="10" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="-10" cy="9" rx="12" ry="10" fill="url(#crimsonRoseGradR)" />
          <ellipse cx="10" cy="9" rx="12" ry="10" fill="url(#crimsonRoseGradR)" />
          <circle cx="0" cy="0" r="10" fill="#4D0911" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Minimalist centered hairline divider with tiny botanical fleuron (Screenshots 1 & 2)
 */
export function EditorialDividerOrnament({ className = '' }: FloralClusterProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-[#5C0A14]/45 ${className}`}
    >
      <span className="h-px w-14 sm:w-20 bg-current" />
      <svg width="15" height="14" viewBox="0 0 24 22" fill="none">
        <path
          d="M12 19.6 C11.6 19.2, 3.2 13.6, 3.2 7.8 C3.2 4.9, 5.5 2.7, 8.3 2.7 C10 2.7, 11.3 3.6, 12 4.9 C12.7 3.6, 14 2.7, 15.7 2.7 C18.5 2.7, 20.8 4.9, 20.8 7.8 C20.8 13.6, 12.4 19.2, 12 19.6Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px w-14 sm:w-20 bg-current" />
    </div>
  );
}

/**
 * Soft translucent botanical foliage accent tucked along the paper edge
 */
export function BotanicalWatermarkLeft({ className = '' }: FloralClusterProps) {
  return (
    <svg
      viewBox="0 0 260 440"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 420 C56 320, 92 210, 128 32"
        stroke="#7A5A46"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.22"
      />
      <path
        d="M36 360 C82 328, 124 282, 168 230"
        stroke="#7A5A46"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.18"
      />
      <path
        d="M66 254 C38 220, 22 184, 14 140"
        stroke="#7A5A46"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.16"
      />

      <path
        d="M128 32 C108 62, 106 94, 122 118 C144 96, 148 64, 128 32Z"
        fill="#8E9674"
        opacity="0.16"
      />
      <path
        d="M114 128 C78 114, 52 120, 34 144 C66 156, 94 150, 114 128Z"
        fill="#8E9674"
        opacity="0.14"
      />
      <path
        d="M110 156 C144 134, 178 134, 204 152 C174 176, 140 176, 110 156Z"
        fill="#7E8666"
        opacity="0.14"
      />
      <path
        d="M92 208 C54 198, 22 210, 6 238 C42 248, 72 236, 92 208Z"
        fill="#8E9674"
        opacity="0.15"
      />
      <path
        d="M168 230 C142 238, 126 258, 124 284 C150 278, 168 258, 168 230Z"
        fill="#8E9674"
        opacity="0.14"
      />
      <path
        d="M62 292 C28 290, 4 308, -6 336 C28 338, 52 322, 62 292Z"
        fill="#7E8666"
        opacity="0.14"
      />
      <path
        d="M84 328 C118 322, 144 334, 160 356 C128 366, 100 356, 84 328Z"
        fill="#8E9674"
        opacity="0.13"
      />

      {/* Soft gold leaf buds */}
      <circle cx="152" cy="192" r="7" fill="#C9A86A" opacity="0.2" />
      <circle cx="182" cy="112" r="5" fill="#C9A86A" opacity="0.18" />
    </svg>
  );
}

/**
 * Embossed champagne-gold wax seal with rose motif for the open hero envelope
 */
export function GoldWaxSeal({ className = '' }: FloralClusterProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="waxGoldOuter" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F1D48F" />
          <stop offset="48%" stopColor="#CFA14D" />
          <stop offset="88%" stopColor="#A67628" />
          <stop offset="100%" stopColor="#7C5314" />
        </radialGradient>
        <radialGradient id="waxGoldInner" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E6C275" />
          <stop offset="70%" stopColor="#B88835" />
          <stop offset="100%" stopColor="#8B5F18" />
        </radialGradient>
      </defs>

      {/* Organic outer wax rim */}
      <path
        d="M40 4 C49 3, 57 7, 63 12 C70 18, 76 26, 76 37 C77 48, 73 59, 64 67 C56 74, 46 77, 36 76 C25 75, 16 70, 10 61 C4 52, 3 41, 6 30 C9 19, 17 10, 27 6 C31 4, 36 4, 40 4Z"
        fill="url(#waxGoldOuter)"
      />
      <circle
        cx="40"
        cy="40"
        r="27"
        fill="url(#waxGoldInner)"
        stroke="#F6DC9D"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <circle
        cx="40"
        cy="40"
        r="24"
        stroke="#6D460E"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Embossed rose & stem */}
      <path
        d="M40 38 V57 M40 48 C35 46, 32 42, 31 39 C35 40, 38 43, 40 48ZM40 51 C45 49, 48 46, 49 43 C45 43, 42 46, 40 51Z"
        stroke="#F7E0A6"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 21 C45 21, 49 25, 49 30 C49 35, 45 38, 40 38 C35 38, 31 35, 31 30 C31 25, 35 21, 40 21Z"
        fill="#E5BF6F"
        stroke="#704810"
        strokeWidth="1"
      />
      <path
        d="M36 29 C36 26, 43 25, 44 29 C45 33, 39 35, 37 32 C35 30, 38 27, 41 28"
        stroke="#6F470E"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Metallic champagne-gold paperclip for the Guestbook card (Screenshot 8)
 */
export function GoldPaperclip({ className = '' }: FloralClusterProps) {
  return (
    <svg
      viewBox="0 0 40 72"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M27 18 V48 C27 54.6 21.6 60 15 60 C8.4 60 3 54.6 3 48 V16 C3 7.7 9.7 1 18 1 C26.3 1 33 7.7 33 16 V42 C33 46.4 29.4 50 25 50 C20.6 50 17 46.4 17 42 V19"
        stroke="#B88A3B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M27 18 V48 C27 54.6 21.6 60 15 60 C8.4 60 3 54.6 3 48 V16 C3 7.7 9.7 1 18 1 C26.3 1 33 7.7 33 16 V42"
        stroke="#E8C97E"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface Point2D {
  x: number;
  y: number;
}

function sampleQuadBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  count: number
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const u = 1 - t;
    pts.push({
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    });
  }
  return pts;
}

function sampleVerticalChain(
  x: number,
  yStart: number,
  yEnd: number,
  count: number,
  sway = 0
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    pts.push({
      x: x + Math.sin(t * Math.PI) * sway,
      y: yStart + (yEnd - yStart) * t,
    });
  }
  return pts;
}

function OrchidBlossom({
  x,
  y,
  scale = 1,
  rotate = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}
      filter="url(#orchidSoftShadow)"
    >
      {/* Top dorsal sepal */}
      <path
        d="M0 -2 C-8 -12, -9 -26, 0 -30 C9 -26, 8 -12, 0 -2Z"
        fill="url(#orchidPetalGrad)"
        stroke="#DFD3BE"
        strokeWidth="0.6"
      />
      {/* Lower left & right sepals */}
      <path
        d="M-2 3 C-10 10, -18 22, -12 27 C-5 25, -1 14, 0 4Z"
        fill="url(#orchidPetalShade)"
        stroke="#DFD3BE"
        strokeWidth="0.6"
      />
      <path
        d="M2 3 C10 10, 18 22, 12 27 C5 25, 1 14, 0 4Z"
        fill="url(#orchidPetalShade)"
        stroke="#DFD3BE"
        strokeWidth="0.6"
      />
      {/* Broad left butterfly petal */}
      <path
        d="M-1 0 C-10 -15, -30 -16, -32 -1 C-33 13, -15 15, -2 4Z"
        fill="url(#orchidPetalGrad)"
        stroke="#E4D9C6"
        strokeWidth="0.6"
      />
      {/* Broad right butterfly petal */}
      <path
        d="M1 0 C10 -15, 30 -16, 32 -1 C33 13, 15 15, 2 4Z"
        fill="url(#orchidPetalGrad)"
        stroke="#E4D9C6"
        strokeWidth="0.6"
      />
      {/* Soft inner petal veins */}
      <path
        d="M-4 -1 Q-16 -5 -22 -1 M4 -1 Q16 -5 22 -1 M0 -4 Q0 -15 0 -22"
        stroke="#E2D3BA"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* Sculptural Orchid Lip (Lưỡi hoa lan) */}
      <path
        d="M-6 1 C-8 7, -4 14, 0 15 C4 14, 8 7, 6 1 C3 -2, -3 -2, -6 1Z"
        fill="url(#orchidLipGold)"
        stroke="#B88B3A"
        strokeWidth="0.5"
      />
      <path
        d="M-3 3 C-2 8, 2 8, 3 3 C2 0, -2 0, -3 3Z"
        fill="#FFFDF9"
      />
      {/* Delicate gold & burgundy center speckling */}
      <circle cx="0" cy="2" r="2.3" fill="#C99944" />
      <circle cx="-1.6" cy="5.5" r="0.75" fill="#6B121D" opacity="0.75" />
      <circle cx="1.6" cy="5.5" r="0.75" fill="#6B121D" opacity="0.75" />
      <circle cx="0" cy="7.2" r="0.7" fill="#6B121D" opacity="0.65" />
    </g>
  );
}

/**
 * Folded warm beige wedding envelope adorned with ivory orchid clusters,
 * cascading vertical pearl strands, twin pearl garlands, and champagne-gold wax seal.
 */
export function OrchidPearlEnvelope({ className = '' }: FloralClusterProps) {
  const leftStrand1 = sampleVerticalChain(62, 82, 212, 23, -1.5);
  const leftStrand2 = sampleVerticalChain(76, 92, 240, 26, 2);
  const leftStrand3 = sampleVerticalChain(91, 86, 154, 12, 0.5);

  const rightStrand1 = sampleVerticalChain(277, 178, 262, 16, -1.5);
  const rightStrand2 = sampleVerticalChain(294, 184, 294, 20, 1.5);
  const rightStrand3 = sampleVerticalChain(311, 172, 244, 14, 0);

  const garlandInner = sampleQuadBezier(
    { x: 142, y: 196 },
    { x: 192, y: 266 },
    { x: 264, y: 184 },
    28
  );
  const garlandOuter = sampleQuadBezier(
    { x: 132, y: 196 },
    { x: 196, y: 292 },
    { x: 274, y: 192 },
    34
  );

  const renderPearl = (pt: Point2D, idx: number, r = 2.35) => (
    <circle
      key={`${pt.x.toFixed(1)}-${pt.y.toFixed(1)}-${idx}`}
      cx={pt.x}
      cy={pt.y}
      r={r}
      fill="url(#pearlSphereGrad)"
    />
  );

  return (
    <svg
      viewBox="0 0 380 306"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <filter id="envDropShadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="10"
            floodColor="#4E0B13"
            floodOpacity="0.16"
          />
        </filter>
        <filter id="flapShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3"
            floodColor="#4E0B13"
            floodOpacity="0.14"
          />
        </filter>
        <filter id="orchidSoftShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3.2"
            floodColor="#4E0B13"
            floodOpacity="0.18"
          />
        </filter>

        <linearGradient id="envBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFE7DB" />
          <stop offset="100%" stopColor="#DFD2BE" />
        </linearGradient>
        <linearGradient id="envPocketGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#E9DEC9" />
          <stop offset="100%" stopColor="#DCCDB6" />
        </linearGradient>
        <linearGradient id="envTopFlapGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#F8F2E8" />
          <stop offset="100%" stopColor="#EAE0CF" />
        </linearGradient>

        <radialGradient id="orchidPetalGrad" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#FAF5EC" />
          <stop offset="100%" stopColor="#E8DCC8" />
        </radialGradient>
        <radialGradient id="orchidPetalShade" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FAF5EC" />
          <stop offset="100%" stopColor="#DED0BA" />
        </radialGradient>
        <radialGradient id="orchidLipGold" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F5E5B8" />
          <stop offset="65%" stopColor="#D7B164" />
          <stop offset="100%" stopColor="#A67A2C" />
        </radialGradient>

        <radialGradient id="pearlSphereGrad" cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F4EDE2" />
          <stop offset="100%" stopColor="#C8B69E" />
        </radialGradient>

        <radialGradient id="sealGoldOuter" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F1D48F" />
          <stop offset="48%" stopColor="#CFA14D" />
          <stop offset="88%" stopColor="#A67628" />
          <stop offset="100%" stopColor="#7C5314" />
        </radialGradient>
        <radialGradient id="sealGoldInner" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E6C275" />
          <stop offset="70%" stopColor="#B88835" />
          <stop offset="100%" stopColor="#8B5F18" />
        </radialGradient>
      </defs>

      {/* Draped Double Pearl Garlands (behind bottom edge of envelope) */}
      <g filter="url(#orchidSoftShadow)">
        {garlandOuter.map((pt, i) => renderPearl(pt, i, 2.3))}
        {garlandInner.map((pt, i) => renderPearl(pt, i, 2.2))}
      </g>

      {/* Vertical Cascading Pearl Strands (Left & Right) */}
      <g filter="url(#orchidSoftShadow)">
        {leftStrand1.map((pt, i) =>
          renderPearl(pt, i, i === leftStrand1.length - 1 ? 2.6 : 2.15)
        )}
        {leftStrand2.map((pt, i) =>
          renderPearl(pt, i, i === leftStrand2.length - 1 ? 2.7 : 2.25)
        )}
        {leftStrand3.map((pt, i) => renderPearl(pt, i, 2.0))}

        {rightStrand1.map((pt, i) =>
          renderPearl(pt, i, i === rightStrand1.length - 1 ? 2.5 : 2.15)
        )}
        {rightStrand2.map((pt, i) =>
          renderPearl(pt, i, i === rightStrand2.length - 1 ? 2.75 : 2.25)
        )}
        {rightStrand3.map((pt, i) => renderPearl(pt, i, 2.1))}
      </g>

      {/* Closed Folded Envelope */}
      <g filter="url(#envDropShadow)">
        <rect
          x="72"
          y="38"
          width="236"
          height="160"
          rx="4"
          fill="url(#envBodyGrad)"
          stroke="#5C0A14"
          strokeOpacity="0.14"
          strokeWidth="0.8"
        />
        {/* Bottom triangular fold */}
        <path
          d="M72 198 L182 115 C187 111, 193 111, 198 115 L308 198 Z"
          fill="url(#envPocketGrad)"
          stroke="#5C0A14"
          strokeOpacity="0.12"
          strokeWidth="0.8"
        />
        {/* Side fold lines */}
        <path
          d="M72 38 L158 122 M308 38 L222 122"
          stroke="#5C0A14"
          strokeOpacity="0.12"
          strokeWidth="0.8"
        />
        {/* Top closed V-flap */}
        <path
          d="M72 38 L183 125 C187 128, 193 128, 197 125 L308 38 Z"
          fill="url(#envTopFlapGrad)"
          stroke="#5C0A14"
          strokeOpacity="0.14"
          strokeWidth="0.8"
          filter="url(#flapShadow)"
        />
      </g>

      {/* Gold Wax Seal at Center Flap Tip */}
      <g transform="translate(190, 126)" filter="url(#flapShadow)">
        <path
          d="M0 -21 C6 -22, 11 -19, 15 -15 C19 -11, 22 -6, 22 0 C22 7, 19 14, 14 18 C9 22, 3 23, -3 22 C-9 21, -15 18, -19 13 C-22 7, -23 0, -21 -7 C-19 -14, -14 -19, -7 -21 C-5 -22, -2 -21, 0 -21Z"
          fill="url(#sealGoldOuter)"
        />
        <circle
          cx="0"
          cy="0"
          r="16"
          fill="url(#sealGoldInner)"
          stroke="#F6DC9D"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <circle
          cx="0"
          cy="0"
          r="13.5"
          stroke="#6D460E"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        {/* Embossed floral motif inside seal */}
        <path
          d="M0 -1 V10 M0 5 C-3 4, -5 1, -5 -1 C-3 0, -1 2, 0 5ZM0 7 C3 6, 5 3, 5 1 C3 1, 1 4, 0 7Z"
          stroke="#F7E0A6"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-5" r="4.5" fill="#E5BF6F" stroke="#704810" strokeWidth="0.8" />
        <path
          d="M-2 -5 C-2 -7, 2 -7.5, 2.5 -5 C3 -3, -1 -2, -2 -4"
          stroke="#6F470E"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </g>

      {/* Top-Left Orchid Cluster (on upper-left edge of envelope) */}
      <OrchidBlossom x={84} y={88} scale={0.62} rotate={-22} />
      <OrchidBlossom x={90} y={56} scale={0.78} rotate={18} />
      <OrchidBlossom x={62} y={64} scale={0.84} rotate={-14} />

      {/* Bottom-Right Orchid Cluster (cascading over lower-right corner) */}
      <OrchidBlossom x={274} y={154} scale={0.88} rotate={-12} />
      <OrchidBlossom x={306} y={142} scale={0.76} rotate={24} />
      <OrchidBlossom x={302} y={178} scale={0.74} rotate={16} />
      <OrchidBlossom x={294} y={224} scale={0.56} rotate={-10} />
    </svg>
  );
}

interface LineArtProps {
  className?: string;
  tone?: 'gold' | 'taupe' | 'burgundy';
}

function getLineArtStroke(tone: LineArtProps['tone']): {
  stem: string;
  accent: string;
} {
  if (tone === 'burgundy') {
    return { stem: '#5C0A14', accent: '#9B7646' };
  }
  if (tone === 'taupe') {
    return { stem: '#8E7358', accent: '#B89457' };
  }
  return { stem: '#B48E52', accent: '#7E5A40' };
}

/**
 * Slender olive branch line-art illustration for paper margins & section transitions
 */
export function OliveLineArtSprig({
  className = '',
  tone = 'gold',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg
      viewBox="0 0 160 320"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Graceful arching stem */}
      <path
        d="M24 306 C42 246, 56 184, 78 122 C92 82, 108 46, 126 14"
        stroke={stem}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M52 212 C34 186, 22 158, 18 126"
        stroke={stem}
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M72 140 C96 122, 118 106, 138 84"
        stroke={stem}
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Fine outline olive leaves */}
      <path
        d="M126 14 C114 26, 112 42, 122 52 C134 40, 136 24, 126 14Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M104 54 C88 46, 72 48, 64 60 C80 68, 96 66, 104 54Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M94 78 C110 72, 126 76, 134 88 C118 96, 102 92, 94 78Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M78 122 C58 108, 42 108, 30 120 C48 134, 66 134, 78 122Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M66 154 C86 150, 104 156, 114 170 C94 176, 76 170, 66 154Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M56 190 C36 184, 20 190, 12 204 C30 212, 46 206, 56 190Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M44 234 C64 230, 82 238, 90 252 C70 258, 52 250, 44 234Z"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M18 126 C8 112, 8 96, 18 86 C28 96, 28 112, 18 126Z"
        stroke={stem}
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Midrib leaf veins */}
      <path
        d="M100 56 Q84 56 70 59 M98 81 Q114 82 128 86 M74 122 Q54 119 37 120 M70 157 Q90 158 107 166 M48 237 Q68 239 83 248"
        stroke={stem}
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Tiny olive fruits / buds */}
      <ellipse cx="92" cy="98" rx="3.4" ry="4.8" transform="rotate(-18 92 98)" stroke={accent} strokeWidth="1" />
      <ellipse cx="44" cy="166" rx="3.2" ry="4.5" transform="rotate(24 44 166)" stroke={accent} strokeWidth="1" />
      <circle cx="138" cy="84" r="2.2" stroke={accent} strokeWidth="1" />
      <circle cx="62" cy="274" r="2.4" stroke={accent} strokeWidth="1" />
    </svg>
  );
}

/**
 * Delicate eucalyptus sprig line-art with coin-shaped leaves & inner veins
 */
export function EucalyptusLineArtSprig({
  className = '',
  tone = 'taupe',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg
      viewBox="0 0 150 300"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 288 C48 228, 60 166, 78 104 C88 70, 100 38, 112 12"
        stroke={stem}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M62 162 C44 146, 30 124, 24 100"
        stroke={stem}
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Alternating eucalyptus leaves */}
      <ellipse cx="112" cy="20" rx="8" ry="12" transform="rotate(16 112 20)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="86" cy="52" rx="11" ry="14" transform="rotate(-38 86 52)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="114" cy="68" rx="11" ry="15" transform="rotate(42 114 68)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="70" cy="100" rx="12" ry="16" transform="rotate(-44 70 100)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="102" cy="120" rx="13" ry="16" transform="rotate(36 102 120)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="26" cy="102" rx="9" ry="12" transform="rotate(-22 26 102)" stroke={stem} strokeWidth="1" />
      <ellipse cx="84" cy="176" rx="13" ry="17" transform="rotate(42 84 176)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="40" cy="196" rx="12" ry="15" transform="rotate(-38 40 196)" stroke={stem} strokeWidth="1.05" />
      <ellipse cx="66" cy="236" rx="12" ry="15" transform="rotate(46 66 236)" stroke={stem} strokeWidth="1.05" />

      {/* Subtle delicate leaf vein strokes & buds */}
      <path
        d="M80 46 L92 58 M108 62 L119 74 M64 94 L76 106 M96 114 L108 126 M78 170 L90 182"
        stroke={stem}
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="118" cy="40" r="2.2" stroke={accent} strokeWidth="1" />
      <circle cx="48" cy="146" r="2" stroke={accent} strokeWidth="1" />
      <circle cx="30" cy="244" r="2.2" stroke={accent} strokeWidth="1" />
    </svg>
  );
}

/**
 * Airy wildflower & baby's-breath botanical line-art spray
 */
export function WildflowerLineArtSprig({
  className = '',
  tone = 'burgundy',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg
      viewBox="0 0 150 260"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Fine curved stems */}
      <path
        d="M28 248 C46 196, 62 146, 86 92 C98 66, 112 44, 126 24"
        stroke={stem}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M58 164 C38 134, 28 106, 26 76"
        stroke={stem}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M72 126 C94 114, 114 98, 128 78"
        stroke={stem}
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Slender grass/leaf accents */}
      <path
        d="M44 204 C28 190, 18 176, 14 160"
        stroke={stem}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M48 194 C66 186, 82 184, 96 188"
        stroke={stem}
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Blossom 1 (top right) */}
      <g transform="translate(126, 24)">
        <circle cx="0" cy="-7" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="0" cy="0" r="2.1" fill={accent} />
      </g>

      {/* Blossom 2 (upper left branch) */}
      <g transform="translate(26, 74) scale(0.86)">
        <circle cx="0" cy="-7" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="0" cy="0" r="2" fill={accent} />
      </g>

      {/* Blossom 3 (mid right) */}
      <g transform="translate(128, 78) scale(0.76)">
        <circle cx="0" cy="-7" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-4" cy="5.5" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="-6.5" cy="-2" r="4.2" stroke={stem} strokeWidth="0.95" />
        <circle cx="0" cy="0" r="2" fill={accent} />
      </g>

      {/* Tiny baby's-breath buds */}
      <circle cx="96" cy="54" r="2.3" stroke={accent} strokeWidth="1" />
      <circle cx="50" cy="116" r="2.2" stroke={accent} strokeWidth="1" />
      <circle cx="102" cy="134" r="2.4" stroke={accent} strokeWidth="1" />
      <circle cx="72" cy="164" r="2" stroke={accent} strokeWidth="1" />
    </svg>
  );
}

/**
 * Fine architectural-botanical corner flourish for framing editorial sections
 */
export function CornerFiligreeLineArt({
  className = '',
  tone = 'gold',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg
      viewBox="0 0 110 110"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 94 V16 C8 11.6, 11.6 8, 16 8 H94"
        stroke={stem}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M15 74 V21 C15 17.7, 17.7 15, 21 15 H74"
        stroke={stem}
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M22 22 C30 18, 36 22, 34 30 C26 32, 22 28, 22 22Z"
        stroke={accent}
        strokeWidth="0.9"
      />
      <circle cx="94" cy="8" r="2" fill={accent} opacity="0.75" />
      <circle cx="8" cy="94" r="2" fill={accent} opacity="0.75" />
    </svg>
  );
}

/**
 * Slender single line-art heart for floating margin particles
 */
export function SingleLineArtHeart({
  className = '',
  tone = 'burgundy',
}: LineArtProps) {
  const { stem } = getLineArtStroke(tone);
  return (
    <svg viewBox="0 0 36 34" fill="none" aria-hidden="true" className={className}>
      <path
        d="M18 30.5 C17.4 30, 4.5 21.2, 4.5 11.8 C4.5 7.2, 8.1 3.8, 12.4 3.8 C15 3.8, 17 5.1, 18 7 C19 5.1, 21 3.8, 23.6 3.8 C27.9 3.8, 31.5 7.2, 31.5 11.8 C31.5 21.2, 18.6 30, 18 30.5Z"
        stroke={stem}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cluster of varied line-art hearts & gentle sparkle dots
 */
export function LineArtHeartCluster({
  className = '',
  tone = 'burgundy',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg viewBox="0 0 140 220" fill="none" aria-hidden="true" className={className}>
      {/* Delicate connecting curve */}
      <path
        d="M28 206 C44 166, 68 148, 62 114 C56 80, 82 54, 108 26"
        stroke={accent}
        strokeWidth="0.9"
        strokeDasharray="3 4"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Primary medium heart */}
      <g transform="translate(36, 92) rotate(-10)">
        <path
          d="M22 37 C21 36.2, 4 24.5, 4 13.5 C4 7.8, 8.4 3.5, 13.8 3.5 C17.1 3.5, 20.1 5.3, 22 8.1 C23.9 5.3, 26.9 3.5, 30.2 3.5 C35.6 3.5, 40 7.8, 40 13.5 C40 24.5, 23 36.2, 22 37Z"
          stroke={stem}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 11.5 C11 8.8, 13.2 7, 15.6 7"
          stroke={accent}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Upper smaller tilted heart */}
      <g transform="translate(80, 38) rotate(12)">
        <path
          d="M14 23.5 C13.3 23, 2.5 15.5, 2.5 8.5 C2.5 4.8, 5.4 2.2, 8.8 2.2 C10.9 2.2, 12.8 3.3, 14 5.1 C15.2 3.3, 17.1 2.2, 19.2 2.2 C22.6 2.2, 25.5 4.8, 25.5 8.5 C25.5 15.5, 14.7 23, 14 23.5Z"
          stroke={accent}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Lower petite heart */}
      <g transform="translate(22, 158) rotate(8)">
        <path
          d="M11 18.5 C10.5 18, 2 12.2, 2 6.8 C2 3.9, 4.3 1.8, 7 1.8 C8.7 1.8, 10.1 2.7, 11 4.1 C11.9 2.7, 13.3 1.8, 15 1.8 C17.7 1.8, 20 3.9, 20 6.8 C20 12.2, 11.5 18, 11 18.5Z"
          stroke={stem}
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Four-point romantic sparkle & light dots */}
      <path
        d="M98 92 L99.5 96.5 L104 98 L99.5 99.5 L98 104 L96.5 99.5 L92 98 L96.5 96.5 Z"
        stroke={accent}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="64" r="1.8" fill={accent} opacity="0.85" />
      <circle cx="88" cy="144" r="1.6" fill={stem} opacity="0.65" />
      <circle cx="114" cy="68" r="1.4" fill={accent} opacity="0.7" />
    </svg>
  );
}

/**
 * Twin interlocking line-art hearts suspended along a slender love-thread arc
 */
export function InterlockingHeartsLineArt({
  className = '',
  tone = 'burgundy',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg viewBox="0 0 150 250" fill="none" aria-hidden="true" className={className}>
      {/* Flowing connecting silk thread */}
      <path
        d="M18 238 C42 204, 88 182, 74 136 C64 104, 42 86, 64 56 C78 36, 104 28, 126 16"
        stroke={accent}
        strokeWidth="1.05"
        strokeLinecap="round"
      />

      {/* Left heart */}
      <g transform="translate(36, 94) rotate(-12)">
        <path
          d="M21 35 C20 34.2, 3.5 23, 3.5 12.6 C3.5 7.2, 7.8 3.2, 13 3.2 C16.2 3.2, 19.1 4.9, 21 7.6 C22.9 4.9, 25.8 3.2, 29 3.2 C34.2 3.2, 38.5 7.2, 38.5 12.6 C38.5 23, 22 34.2, 21 35Z"
          stroke={stem}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Right interlocking heart */}
      <g transform="translate(64, 102) rotate(11)">
        <path
          d="M19 31.5 C18.1 30.8, 3.2 20.8, 3.2 11.4 C3.2 6.5, 7.1 2.8, 11.8 2.8 C14.7 2.8, 17.3 4.4, 19 6.8 C20.7 4.4, 23.3 2.8, 26.2 2.8 C30.9 2.8, 34.8 6.5, 34.8 11.4 C34.8 20.8, 19.9 30.8, 19 31.5Z"
          stroke={accent}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Tiny drifting heart at upper curve */}
      <g transform="translate(94, 34) rotate(6)">
        <path
          d="M9 15 C8.5 14.6, 1.8 10, 1.8 5.5 C1.8 3.2, 3.6 1.5, 5.8 1.5 C7.1 1.5, 8.3 2.2, 9 3.4 C9.7 2.2, 10.9 1.5, 12.2 1.5 C14.4 1.5, 16.2 3.2, 16.2 5.5 C16.2 10, 9.5 14.6, 9 15Z"
          stroke={stem}
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Soft sparkle dots */}
      <circle cx="48" cy="68" r="1.7" fill={accent} opacity="0.8" />
      <circle cx="116" cy="148" r="1.9" fill={stem} opacity="0.65" />
      <path
        d="M114 78 L115.3 82 L119.3 83.3 L115.3 84.6 L114 88.6 L112.7 84.6 L108.7 83.3 L112.7 82 Z"
        stroke={accent}
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Graceful flowing love-thread ribbon with delicate heart-loop & twinkle nodes
 */
export function LoveThreadRibbon({
  className = '',
  tone = 'gold',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg viewBox="0 0 140 300" fill="none" aria-hidden="true" className={className}>
      {/* Smooth S-curve thread with gentle heart loop in the middle */}
      <path
        d="M28 286 C56 244, 96 218, 76 178 C66 158, 42 152, 48 134 C54 116, 78 122, 74 140 C69 162, 34 156, 46 116 C56 82, 98 62, 114 18"
        stroke={stem}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M42 248 C70 228, 92 204, 104 176"
        stroke={accent}
        strokeWidth="0.75"
        strokeDasharray="2.5 4.5"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Tiny heart perched near upper curve */}
      <g transform="translate(88, 44) rotate(14)">
        <path
          d="M12 20 C11.4 19.5, 2.2 13.2, 2.2 7.2 C2.2 4.1, 4.7 1.8, 7.6 1.8 C9.4 1.8, 11 2.8, 12 4.4 C13 2.8, 14.6 1.8, 16.4 1.8 C19.3 1.8, 21.8 4.1, 21.8 7.2 C21.8 13.2, 12.6 19.5, 12 20Z"
          stroke={accent}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Tiny heart near lower tail */}
      <g transform="translate(26, 214) rotate(-14)">
        <path
          d="M9 15 C8.5 14.6, 1.8 10, 1.8 5.5 C1.8 3.2, 3.6 1.5, 5.8 1.5 C7.1 1.5, 8.3 2.2, 9 3.4 C9.7 2.2, 10.9 1.5, 12.2 1.5 C14.4 1.5, 16.2 3.2, 16.2 5.5 C16.2 10, 9.5 14.6, 9 15Z"
          stroke={stem}
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Soft twinkle sparkles */}
      <circle cx="114" cy="18" r="2.2" fill={stem} opacity="0.8" />
      <circle cx="32" cy="108" r="1.6" fill={accent} opacity="0.8" />
      <circle cx="96" cy="196" r="1.8" fill={stem} opacity="0.7" />
      <path
        d="M54 78 L55.4 82.2 L59.6 83.6 L55.4 85 L54 89.2 L52.6 85 L48.4 83.6 L52.6 82.2 Z"
        stroke={accent}
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Fine architectural corner flourish accented with a petite line-art heart
 */
export function LoveCornerFlourish({
  className = '',
  tone = 'gold',
}: LineArtProps) {
  const { stem, accent } = getLineArtStroke(tone);
  return (
    <svg viewBox="0 0 110 110" fill="none" aria-hidden="true" className={className}>
      <path
        d="M8 92 V16 C8 11.6, 11.6 8, 16 8 H92"
        stroke={stem}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M15 72 V21 C15 17.7, 17.7 15, 21 15 H72"
        stroke={stem}
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.7"
      />
      <g transform="translate(21, 21) rotate(-8)">
        <path
          d="M7 11.5 C6.6 11.2, 1.4 7.7, 1.4 4.2 C1.4 2.4, 2.8 1.1, 4.5 1.1 C5.6 1.1, 6.5 1.7, 7 2.6 C7.5 1.7, 8.4 1.1, 9.5 1.1 C11.2 1.1, 12.6 2.4, 12.6 4.2 C12.6 7.7, 7.4 11.2, 7 11.5Z"
          stroke={accent}
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="92" cy="8" r="1.8" fill={accent} opacity="0.75" />
      <circle cx="8" cy="92" r="1.8" fill={accent} opacity="0.75" />
    </svg>
  );
}
