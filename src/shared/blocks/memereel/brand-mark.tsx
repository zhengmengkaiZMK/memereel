// MemeReel brand mark (logo option A, "Caption Play"): a play button inside a speech bubble.
// Transparent background; the full app icon with its tile is public/logo.svg.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="36 42 196 196"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path fill="#a79ae9" d="M98 60H182A46 46 0 0 1 228 106V142A46 46 0 0 1 182 188H144L86 226Q78 232 80 222L88 187A46 46 0 0 1 52 142V106A46 46 0 0 1 98 60Z" />
      <path fill="#dbf957" d="M86 48H170A46 46 0 0 1 216 94V130A46 46 0 0 1 170 176H132L74 214Q66 220 68 210L76 175A46 46 0 0 1 40 130V94A46 46 0 0 1 86 48Z" />
      <path
        fill="#101015"
        stroke="#101015"
        strokeWidth={16}
        strokeLinejoin="round"
        d="M112 84L112 140L160 112Z"
      />
    </svg>
  );
}
