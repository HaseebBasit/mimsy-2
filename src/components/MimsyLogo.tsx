import Link from "next/link";

interface MimsyMarkProps {
  color?: string;
  size?: number;
  className?: string;
}

/**
 * Custom minimalist yarn ball + crochet hook SVG mark shared across
 * the header lockup, footer, and auth pages.
 */
export function MimsyMark({
  color = "#B5132F",
  size = 40,
  className = "",
}: MimsyMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="18.5" cy="21.5" r="12" stroke={color} strokeWidth="2.1" />
      <path
        d="M9.5 16.2C13.8 14.5 21.8 15.6 28.2 21.2"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7.8 22.8C13.4 19.8 21.4 20.6 29.2 25.4"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M13.2 10.9C11.8 16.5 12.6 24.4 16.8 32.3"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M21.4 9.9C19.6 15.8 19.6 23.2 23.2 31.8"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M27.2 30.2C30.2 32.1 33.4 31.7 35.5 29.8"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M11 31L31.8 8.8C32.9 7.6 34.7 7.6 35.6 8.8C36.3 9.7 35.9 11.2 34.6 11.6L33.2 12"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface MimsyLogoProps {
  variant?: "brand" | "white";
  className?: string;
}

/**
 * MIMSY brand lockup featuring the yarn ball + crochet hook mark,
 * serif wordmark, and craft subtitle.
 */
export function MimsyLogo({ variant = "brand", className = "" }: MimsyLogoProps) {
  const isWhite = variant === "white";
  const primaryColor = isWhite ? "#FFFFFF" : "#B5132F";
  const subtitleColor = isWhite ? "text-white/95" : "text-[#6B474F]";
  const wordmarkColor = isWhite ? "text-white" : "text-[#B5132F]";

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-3 group rounded-[26px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5132F] focus-visible:ring-offset-2 ${className}`}
      aria-label="MIMSY Crochet Patterns & Classes, home"
    >
      <MimsyMark
        color={primaryColor}
        className="transition-transform duration-200 group-hover:scale-105"
      />

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-bold text-2xl tracking-[0.06em] ${wordmarkColor}`}
        >
          MIMSY
        </span>
        <span className={`text-xs font-medium tracking-wide mt-0.5 ${subtitleColor}`}>
          Crochet Patterns &amp; Classes
        </span>
      </div>
    </Link>
  );
}
