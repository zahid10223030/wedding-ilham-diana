interface PaperPlaneProps {
  size?: number;
  className?: string;
  stroke?: string;
}

/** Ikon pesawat kertas (SVG) dipakai di segel, animasi, dan melayang. */
export function PaperPlane({ size = 44, className = "", stroke = "currentColor" }: PaperPlaneProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 30 L60 6 L40 58 L30 38 Z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 38 L60 6" stroke={stroke} strokeWidth="2.5" />
    </svg>
  );
}
