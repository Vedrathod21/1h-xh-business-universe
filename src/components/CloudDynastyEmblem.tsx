interface CloudDynastyEmblemProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Original Cloud Dynasty sovereign emblem:
 * Orbital celestial ring (infinity) + twin cloud-horizon arcs + sovereign apex diamond (dynasty).
 */
export function CloudDynastyEmblem({
  size = 34,
  animated = true,
  className = '',
}: CloudDynastyEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="cdEmblemSilver" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4F3EF" />
          <stop offset="55%" stopColor="#AAB7C8" />
          <stop offset="100%" stopColor="#315D91" />
        </linearGradient>
        <linearGradient id="cdEmblemGold" x1="24" y1="8" x2="24" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4CB96" />
          <stop offset="65%" stopColor="#C8A96B" />
          <stop offset="100%" stopColor="#8E723C" />
        </linearGradient>
      </defs>

      {/* Subtle orbiting celestial ring */}
      <g className={animated ? 'cd-emblem-orbit' : ''}>
        <circle
          cx="24"
          cy="24"
          r="20.5"
          stroke="url(#cdEmblemSilver)"
          strokeWidth="0.9"
          strokeOpacity="0.6"
          strokeDasharray="18 6"
        />
        <circle cx="24" cy="3.5" r="1.4" fill="#C8A96B" />
      </g>

      {/* Inner sovereign frame ring */}
      <circle cx="24" cy="24" r="15.5" stroke="#AAB7C8" strokeOpacity="0.28" strokeWidth="0.8" />

      {/* Horizon cloud-wing arcs representing Infinite Sky */}
      <path
        d="M11.5 27.5C14.8 24.5 18.8 23.2 24 23.2C29.2 23.2 33.2 24.5 36.5 27.5"
        stroke="url(#cdEmblemSilver)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M15 31.2C17.8 29.4 20.8 28.6 24 28.6C27.2 28.6 30.2 29.4 33 31.2"
        stroke="#C8A96B"
        strokeOpacity="0.7"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Apex Sovereign Diamond representing Eternal Dynasty */}
      <path
        d="M24 10L29.5 19.5L24 24.2L18.5 19.5L24 10Z"
        stroke="url(#cdEmblemGold)"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="rgba(200, 169, 107, 0.12)"
      />
      <circle cx="24" cy="18.2" r="1.5" fill="#F4F3EF" />
    </svg>
  );
}
