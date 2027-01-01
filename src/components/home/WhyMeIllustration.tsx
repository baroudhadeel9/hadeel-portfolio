import React from 'react';

/**
 * Custom editorial flat vector illustration in the exact 60-30-10 brand palette
 * (#7A5179 Dusty Plum, #B7CE76 Botanical Lime, #231829 Ink, #F7EEE6 Cream).
 * Pure inline SVG for instant load, infinite sharpness, and zero seam on #FFFCF9.
 */
export const WhyMeIllustration: React.FC = () => (
  <svg
    viewBox="0 0 420 310"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[380px] lg:max-w-[420px] h-auto select-none"
    role="img"
    aria-label="Illustration of a desktop monitor, laptop, mobile screen, and React atom representing front-end engineering"
  >
    {/* Soft Editorial Ambient Backdrop */}
    <ellipse cx="212" cy="166" rx="146" ry="116" fill="#F7EEE6" />
    <ellipse cx="210" cy="264" rx="144" ry="16" fill="#F0E5F0" />

    {/* Floating Minimal React Atom (Top-Left) */}
    <g transform="translate(78, 102)">
      <g className="motion-float-a">
        <circle cx="0" cy="0" r="29" fill="#FFFCF9" stroke="#E1D3C7" strokeWidth="1.5" />
        <g className="motion-orbit-spin">
          <ellipse cx="0" cy="0" rx="17" ry="6.8" stroke="#7A5179" strokeWidth="2.1" />
          <ellipse
            cx="0"
            cy="0"
            rx="17"
            ry="6.8"
            stroke="#7A5179"
            strokeWidth="2.1"
            transform="rotate(60)"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="17"
            ry="6.8"
            stroke="#7A5179"
            strokeWidth="2.1"
            transform="rotate(-60)"
          />
        </g>
        <circle cx="0" cy="0" r="3.4" fill="#B7CE76" />
      </g>
    </g>

    {/* Desktop Monitor Stand */}
    <path d="M202 214H244L250 248H196L202 214Z" fill="#46394A" />
    <rect x="176" y="246" width="94" height="9" rx="4.5" fill="#231829" />

    {/* Main Desktop Monitor */}
    <rect x="116" y="70" width="214" height="148" rx="15" fill="#231829" />
    <rect x="125" y="79" width="196" height="122" rx="8" fill="#FFFCF9" />

    {/* Editor Top Bar inside Monitor */}
    <rect x="125" y="79" width="196" height="20" rx="8" fill="#F7EEE6" />
    <rect x="125" y="91" width="196" height="8" fill="#F7EEE6" />
    <circle cx="137" cy="89" r="2.8" fill="#D7C0D6" />
    <circle cx="147" cy="89" r="2.8" fill="#B7CE76" />
    <circle cx="157" cy="89" r="2.8" fill="#CCB9AA" />
    <line x1="125" y1="99" x2="321" y2="99" stroke="#E1D3C7" strokeWidth="1.2" />

    {/* Code Editor Left Pane */}
    <rect x="134" y="108" width="96" height="84" rx="6" fill="#F0E5F0" fillOpacity="0.55" />
    <rect x="142" y="117" width="38" height="6" rx="3" fill="#7A5179" />
    <rect x="149" y="129" width="56" height="5.5" rx="2.75" fill="#B7CE76" />
    <rect x="149" y="140" width="44" height="5.5" rx="2.75" fill="#CCB9AA" />
    <rect x="156" y="151" width="58" height="5.5" rx="2.75" fill="#7A5179" fillOpacity="0.72" />
    <rect x="156" y="162" width="34" height="5.5" rx="2.75" fill="#5F3C5E" fillOpacity="0.55" />
    <rect x="142" y="173" width="48" height="5.5" rx="2.75" fill="#B7CE76" />

    {/* UI Output Preview Right Pane */}
    <rect
      x="238"
      y="108"
      width="74"
      height="84"
      rx="6"
      fill="#F7EEE6"
      stroke="#E1D3C7"
      strokeWidth="1.2"
    />
    <rect x="246" y="117" width="58" height="26" rx="5" fill="#7A5179" />
    <rect x="252" y="125" width="30" height="4" rx="2" fill="#F7EEE6" />
    <rect x="252" y="133" width="20" height="3" rx="1.5" fill="#B7CE76" />
    <rect x="246" y="150" width="26" height="14" rx="3" fill="#FFFCF9" stroke="#E1D3C7" />
    <rect x="278" y="150" width="26" height="14" rx="3" fill="#FFFCF9" stroke="#E1D3C7" />
    <rect x="246" y="171" width="58" height="11" rx="4" fill="#B7CE76" />

    {/* Monitor Chin Indicator */}
    <circle className="motion-twinkle" cx="223" cy="209.5" r="2.2" fill="#B7CE76" />

    {/* Floating Code Window Card (Top-Right) */}
    <g transform="translate(282, 34)">
      <g className="motion-float-b">
        <rect
          x="0"
          y="0"
          width="96"
          height="68"
          rx="12"
          fill="#FFFCF9"
          stroke="#D7C0D6"
          strokeWidth="1.5"
        />
        <rect x="0" y="0" width="96" height="18" rx="12" fill="#7A5179" />
        <rect x="0" y="10" width="96" height="8" fill="#7A5179" />
        <circle cx="13" cy="9" r="2.4" fill="#F7EEE6" />
        <circle cx="22" cy="9" r="2.4" fill="#B7CE76" />
        {/* Geometric </> Symbol */}
        <path
          d="M36 37L26 44.5L36 52"
          stroke="#7A5179"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M52 33L44 56" stroke="#B7CE76" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M60 37L70 44.5L60 52"
          stroke="#7A5179"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>

    {/* Overlapping Responsive Laptop (Bottom-Left) */}
    <g transform="translate(52, 168)">
      <rect x="12" y="0" width="114" height="76" rx="10" fill="#231829" />
      <rect x="19" y="7" width="100" height="62" rx="5" fill="#FFFCF9" />
      <rect x="26" y="14" width="46" height="7" rx="3.5" fill="#7A5179" />
      <rect x="26" y="27" width="86" height="4.5" rx="2.25" fill="#E1D3C7" />
      <rect x="26" y="36" width="66" height="4.5" rx="2.25" fill="#E1D3C7" />
      <rect x="26" y="48" width="38" height="13" rx="4" fill="#B7CE76" />
      <rect x="70" y="48" width="42" height="13" rx="4" fill="#F0E5F0" />
      {/* Laptop Base */}
      <path
        d="M0 76H138L131 85C129.6 86.8 127.4 88 125 88H13C10.6 88 8.4 86.8 7 85L0 76Z"
        fill="#46394A"
      />
      <rect x="52" y="76" width="34" height="4" rx="2" fill="#CCB9AA" />
    </g>

    {/* Minimal Responsive Phone Card (Bottom-Right) */}
    <g transform="translate(318, 162)">
      <rect x="0" y="0" width="52" height="88" rx="12" fill="#231829" />
      <rect x="5" y="6" width="42" height="76" rx="8" fill="#FFFCF9" />
      <rect x="18" y="9" width="16" height="3" rx="1.5" fill="#E1D3C7" />
      <rect x="10" y="18" width="32" height="22" rx="5" fill="#7A5179" />
      <rect x="10" y="46" width="32" height="5" rx="2.5" fill="#E1D3C7" />
      <rect x="10" y="55" width="24" height="5" rx="2.5" fill="#D7C0D6" />
      <rect x="10" y="66" width="32" height="10" rx="4" fill="#B7CE76" />
    </g>

    {/* Signature 4-Point Botanical Lime Sparkle Stars */}
    <path
      className="motion-twinkle"
      d="M114 34C115.1 41.2 119.2 45.3 126.4 46.4C119.2 47.5 115.1 51.6 114 58.8C112.9 51.6 108.8 47.5 101.6 46.4C108.8 45.3 112.9 41.2 114 34Z"
      fill="#B7CE76"
    />
    <path
      className="motion-twinkle-delay"
      d="M388 122C388.7 126.8 391.4 129.5 396.2 130.2C391.4 130.9 388.7 133.6 388 138.4C387.3 133.6 384.6 130.9 379.8 130.2C384.6 129.5 387.3 126.8 388 122Z"
      fill="#B7CE76"
    />
    <circle cx="304" cy="248" r="4" fill="#D7C0D6" />
    <circle cx="152" cy="48" r="3.2" fill="#7A5179" fillOpacity="0.45" />
  </svg>
);
