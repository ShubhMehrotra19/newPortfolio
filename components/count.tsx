"use client";

import { useEffect, useRef } from "react";

const length = 1800;

/** Counts up slowly, then faster and faster: 1, 2, 4, 8 and on. Without `run`, it starts when it comes into view. */
export function Count({ to, run }: { to: number; run?: boolean }) {
  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = number.current;
    if (!element || run === false || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function start() {
      const began = performance.now();
      const step = (now: number) => {
        const part = Math.min(Math.max((now - began) / length, 0), 1);
        element!.textContent = String(Math.round(to ** part));
        if (part < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    let watcher: IntersectionObserver | undefined;
    if (run) start();
    else {
      watcher = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        watcher?.disconnect();
        start();
      }, { threshold: 1 });
      watcher.observe(element);
    }
    return () => {
      cancelAnimationFrame(frame);
      watcher?.disconnect();
      element.textContent = String(to);
    };
  }, [to, run]);

  return (
    <span className="tabular-nums">
      <span ref={number}>{to}</span>+
    </span>
  );
}
