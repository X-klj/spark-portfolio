import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

const paths = {
  arrowRight: <path d="M4 12h15M13 5l7 7-7 7" />,
  arrowLeft: <path d="M20 12H5M11 5l-7 7 7 7" />,
  arrowDown: <path d="M12 4v15M5 13l7 7 7-7" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  play: <path d="M8 5.4v13.2L18.6 12z" fill="currentColor" stroke="none" />,
  heart: (
    <path d="M12 20.5 4.8 13.3a5.2 5.2 0 0 1 7.2-7.5 5.2 5.2 0 0 1 7.2 7.5Z" />
  ),
  bookmark: <path d="M6.5 4.5h11v16L12 16.7l-5.5 3.8Z" />,
  share: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.2 10.8 7.6-4.3M8.2 13.2l7.6 4.3" />
    </>
  ),
} as const;

type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 12,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={cn("od-icon", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ "--od-icon-size": `${size}px` } as CSSProperties}
    >
      {paths[name]}
    </svg>
  );
}
