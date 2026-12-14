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
      {/* Geometric O / offset-sheet monogram */}
      <rect
        x="10.5"
        y="9"
        width="13"
        height="16"
        rx="6.5"
        stroke="currentColor"
        strokeWidth="2.8"
      />
      <path
        d="M13 17H21"
        stroke="var(--brand-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
