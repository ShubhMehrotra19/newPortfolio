import type { ComponentProps } from "react";
import { cn } from "@/components/crescent/lib/cn";

const paths = {
  check: "m3.5 8.5 3 3 6-7",
  minus: "M4 8h8",
  close: "m4 4 8 8m0-8-8 8",
  down: "m4 6 4 4 4-4",
  left: "m10 4-4 4 4 4",
  right: "m6 4 4 4-4 4",
  first: "m11 4-4 4 4 4M5 4v8",
  last: "m5 4 4 4-4 4m6-8v8",
  sort: "m5 6 3-3 3 3M5 10l3 3 3-3",
  up: "M8 13V3M4 7l4-4 4 4",
  search: "M11 11l3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z",
  calendar: "M2.5 4.5h11v9h-11zM2.5 7.5h11M5.5 2.5v3m5-3v3",
  upload: "M8 10.5v-8m-3 3 3-3 3 3M2.5 10.5v3h11v-3",
  alert: "M8 4v5m0 2.75v.01",
  info: "M8 7.5v4.25M8 4.5v.01",
  plus: "M8 3.5v9M3.5 8h9",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  copy: "M5.5 5.5v-3h8v8h-3m-8-5h8v8h-8z",
  eye: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM9.75 8a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0Z",
  hidden: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM3 13 13 3",
  pause: "M5.5 3.5v9M10.5 3.5v9",
  play: "M5 3v10l8-5z",
  star: "m8 1.75 1.9 3.95 4.35.6-3.17 3.02.77 4.33L8 11.55l-3.85 2.1.77-4.33L1.75 6.3l4.35-.6z",
};

/** The few icons the components need. They sit beside words, or in a button with its own name. */
export function Icon({ name, className, ...props }: ComponentProps<"svg"> & { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      className={cn("size-4 shrink-0", className)}
    >
      <path d={paths[name]} />
    </svg>
  );
}
