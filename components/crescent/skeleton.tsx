import type { ComponentProps } from "react";
import { cn } from "@/components/crescent/lib/cn";

/** A gray shape where content will be. Size it with `className`, and say "Loading" once nearby. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={cn("animate-pulse rounded-cr bg-cr-line motion-reduce:animate-none", className)}
    />
  );
}
