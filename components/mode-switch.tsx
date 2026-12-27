"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { ThemeToggle } from "@/components/crescent/theme-toggle";

function watch(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function apply(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  try {
    localStorage.setItem("mode", dark ? "dark" : "light");
  } catch {
    // Storage can be blocked. The switch still works for this visit.
  }
}

export function ModeSwitch() {
  const dark = useSyncExternalStore(watch, () => document.documentElement.classList.contains("dark"), () => false);

  return (
    <ThemeToggle
      checked={dark}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const { style } = document.documentElement;
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        style.setProperty("--from-x", `${x}px`);
        style.setProperty("--from-y", `${y}px`);
        // Just far enough to reach the farthest corner.
        style.setProperty("--spread", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
      }}
      onCheckedChange={(next) => {
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still || !document.startViewTransition) return apply(next);
        document.startViewTransition(() => flushSync(() => apply(next)));
      }}
    />
  );
}
