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
      <svg width="16" height="12" viewBox="0 0 24 18" fill="none">
        <path
          d="M12 15C12 15 12 6 12 3M12 10C9.2 9.5 6.8 7.5 6 4.5C9 4.8 11.2 6.8 12 10ZM12 10C14.8 9.5 17.2 7.5 18 4.5C15 4.8 12.8 6.8 12 10Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="15.5" r="1.2" fill="currentColor" />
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
