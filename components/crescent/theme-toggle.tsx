"use client";

import { useId, type ComponentProps } from "react";
import { clsx } from "clsx";

/** Each star: across, down and size, in the sky's 80 by 40 box. */
const stars = [
  [10, 11, 0.9], [17, 28, 1.3], [24, 8, 0.7], [27, 20, 1], [35, 31, 0.8],
  [38, 12, 1.4], [8, 22, 0.6], [30, 34, 0.6], [43, 24, 0.7],
];

/** Each crater: across, down and size. All sit on the lit side. */
const craters = [
  [51, 17, 2.2], [54.5, 26.5, 2.8], [49.5, 22.5, 1.2], [62, 30.5, 1.6], [52.8, 11.5, 1.2],
];

const crescent = "M59.51 6.01A14 14 0 1 0 73.29 24.39A11.5 11.5 0 1 1 59.51 6.01Z";
// Only clsx here: this sits in page headers, where the merging helper would add 9 KB.
const move = "transition duration-500 ease-out motion-reduce:transition-none";

export type ThemeToggleProps = Omit<ComponentProps<"button">, "onChange" | "children"> & {
  /** Whether dark mode is on. */
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label"?: string;
};

/**
 * Switches between light and dark. A yellow sun in a blue sky by day, a gray moon
 * and stars on black by night. The picture follows the page's `.dark` class, so
 * it is right from the first paint.
 */
export function ThemeToggle({
  checked,
  onCheckedChange,
  className,
  onClick,
  "aria-label": label = "Dark mode",
  ...props
}: ThemeToggleProps) {
  const lit = useId();

  return (
    <button
      {...props}
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onCheckedChange(!checked);
      }}
      className={clsx(
        "cr-focus relative h-10 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full border border-cr-control bg-cr-day forced-color-adjust-none disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:h-11 pointer-coarse:w-22 [.dark_&]:bg-cr-night",
        className
      )}
    >
      <svg aria-hidden viewBox="0 0 80 40" className="absolute inset-0 size-full">
        <clipPath id={lit}>
          <path d={crescent} />
        </clipPath>

        <g className={clsx(move, "[.dark_&]:translate-y-5 [.dark_&]:opacity-0")}>
          <path d="M44 34a5 5 0 0 1 1-9.9 7.5 7.5 0 0 1 14-2.4 6 6 0 0 1 8.6 5A3.8 3.8 0 0 1 67 34Z" className="fill-cr-cloud" />
          <path d="M44 34a5 5 0 0 1-4-3.2H69.9A3.8 3.8 0 0 1 67 34Z" className="fill-cr-cloud-shade" />
          <path d="M52 13a2.2 2.2 0 0 1 .4-4.3 3.6 3.6 0 0 1 6.7-.9A2.7 2.7 0 0 1 62 13Z" className="fill-cr-cloud" />
        </g>

        <g className={clsx(move, "[.dark_&]:translate-x-10 [.dark_&]:opacity-0")}>
          <g className="stroke-cr-sun" strokeWidth="2.2" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
              <path key={turn} d="M20 7v-2.2" transform={`rotate(${turn} 20 20)`} />
            ))}
          </g>
          <circle cx="20" cy="20" r="9.5" className="fill-cr-sun-shade" />
          <circle cx="19.2" cy="19.2" r="8.3" className="fill-cr-sun" />
          <circle cx="17.2" cy="17.2" r="4.4" className="fill-cr-sun-glow" />
        </g>

        <g className={clsx(move, "opacity-0 [.dark_&]:opacity-100")}>
          {stars.map(([x, y, size]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={size} className="fill-cr-star" />
          ))}
          <path d="M22 13q.5 2.5 3 3-2.5.5-3 3-.5-2.5-3-3 2.5-.5 3-3Z" className="fill-cr-star" />
        </g>

        <g className={clsx(move, "-translate-x-10 opacity-0 [.dark_&]:translate-x-0 [.dark_&]:opacity-100")}>
          {/* The unlit side, just visible against the sky. */}
          <circle cx="60" cy="20" r="14" className="fill-cr-moon-dark" />
          <g clipPath={`url(#${lit})`}>
            <circle cx="60" cy="20" r="14" className="fill-cr-moon-glow" />
            <circle cx="61.6" cy="18.6" r="13.6" className="fill-cr-moon" />
            <circle cx="65.4" cy="16" r="13.2" className="fill-cr-moon-shade" />
            {craters.map(([x, y, size]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r={size} className="fill-cr-crater" />
                <circle cx={x + size * 0.22} cy={y + size * 0.22} r={size * 0.72} className="fill-cr-crater-floor" />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </button>
  );
}
