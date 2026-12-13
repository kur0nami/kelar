interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Spreadsheet cell frame */}
      <rect
        x="2"
        y="2"
        width="30"
        height="30"
        rx="6"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Active cell fill-handle accent at bottom-right */}
      <rect
        x="28"
        y="28"
        width="6"
        height="6"
        rx="1.5"
        fill="var(--brand-primary)"
      />
      {/* Geometric K lettermark */}
      <path
        d="M11.5 9.5V24.5H14.5V18.4L20.6 24.5H24.6L17.4 17.3L24.1 9.5H20.3L14.5 16.3V9.5H11.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
