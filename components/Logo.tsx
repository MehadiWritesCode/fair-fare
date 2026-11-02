import Link from "next/link";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="512" height="512" rx="112" fill="#FFC21A" />
      <g transform="translate(0 -12)">
        <path
          d="M256 100A125 125 0 0 1 381 225C381 305 306 372 256 440C206 372 131 305 131 225A125 125 0 0 1 256 100Z"
          fill="#17283A"
        />
        <rect x="194" y="190" width="124" height="28" rx="14" fill="#FFC21A" />
        <rect x="194" y="232" width="124" height="28" rx="14" fill="#FFC21A" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5"
      aria-label="ভাড়া কত? হোম"
    >
      <LogoMark size={34} />
      <span className="font-display text-2xl font-extrabold leading-none">
        ভাড়া কত?
      </span>
    </Link>
  );
}
