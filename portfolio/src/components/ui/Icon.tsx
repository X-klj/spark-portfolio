import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

const paths = {
  arrowRight: <path d="M4 12h15M13 5l7 7-7 7" />,
  arrowLeft: <path d="M20 12H5M11 5l-7 7 7 7" />,
  arrowDown: <path d="M12 4v15M5 13l7 7 7-7" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  play: <path d="M8 5.4v13.2L18.6 12z" fill="currentColor" stroke="none" />,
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
