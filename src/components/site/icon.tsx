import type { SVGProps } from "react";

const paths = {
  book: "M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4V4Zm9 3a3 3 0 0 1 3-3h5v15h-4a4 4 0 0 0-4 2",
  lab: "M9 3h6M10 3v6L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3M8 14h8",
  bulb: "M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0c-1 .8-1 2-1 2H9s0-1.2-1-2Z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  play: "m9 5 11 7-11 7V5Z",
  pause: "M8 5v14M16 5v14",
  step: "m5 5 10 7-10 7V5ZM19 5v14",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  cursor: "m5 3 14 10-7 1-3 7L5 3Z",
  circle: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v8M8 12h8",
  connect:
    "M4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6 5h5a4 4 0 0 1 4 4v6a4 4 0 0 0 3 4m-5-3 3 3-3 3",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
  check: "m5 12 4 4L19 6",
  close: "m6 6 12 12M6 18 18 6",
  chevron: "m9 5 7 7-7 7",
  search: "M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18",
  start: "M2 12h9m-4-4 4 4-4 4M17 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z",
  accept:
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z",
  shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6",
  external: "M14 3h7v7m0-7L10 14M10 3H3v18h18v-7",
  info: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 11v6M12 7h.01",
} as const;

export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
