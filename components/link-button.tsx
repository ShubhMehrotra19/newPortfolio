import type { ComponentProps } from "react";
import { cn } from "@/components/crescent/lib/cn";

/** A link that looks like Crescent's button. Its label always stays on one line. */
export function LinkButton({ variant = "primary", className, ...props }: ComponentProps<"a"> & { variant?: "primary" | "secondary" }) {
  return (
    <a
      {...props}
      className={cn(
        "cr-focus inline-flex h-12 items-center justify-center rounded-cr px-4 sm:px-5 text-base font-semibold whitespace-nowrap transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none",
        variant === "primary"
          ? "bg-cr-primary text-cr-on-primary hover:bg-cr-primary-hover"
          : "bg-cr-soft text-cr-on-soft hover:bg-cr-soft-hover",
        className
      )}
    />
  );
}
