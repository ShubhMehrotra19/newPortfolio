"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const grow = 0.38; // How much bigger the icon under the cursor gets.
const reach = 110; // How far from the cursor, in pixels, icons still grow.

/**
 * The dock's list. Under a mouse, icons grow the closer they are to the cursor and
 * push the others aside, as on a Mac. Touch and reduced motion leave it still.
 */
export function Magnify({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  function follow(event: PointerEvent) {
    const ul = list.current;
    if (!ul || event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The list itself never moves or scales, so these measurements hold still while icons grow.
    const cursor = event.clientX - ul.getBoundingClientRect().left;
    const items = ([...ul.children] as HTMLElement[]).filter((item) => item.offsetWidth);
    const extra = items.map((item) => {
      if (!("grows" in item.dataset)) return 0;
      const away = Math.abs(cursor - (item.offsetLeft + item.offsetWidth / 2));
      return away < reach ? (grow * (1 + Math.cos((Math.PI * away) / reach))) / 2 : 0;
    });
    const widths = items.map((item, index) => item.offsetWidth * extra[index]);
    const total = widths.reduce((sum, width) => sum + width, 0);
    let before = -total / 2;
    items.forEach((item, index) => {
      item.style.setProperty("--scale", String(1 + extra[index]));
      item.style.setProperty("--shift", `${before + widths[index] / 2}px`);
      before += widths[index];
    });
    ul.style.setProperty("--widen", String(1 + total / ul.offsetWidth));
    ul.dataset.near = "";
  }

  function settle() {
    const ul = list.current;
    if (!ul) return;
    delete ul.dataset.near;
    ul.style.removeProperty("--widen");
    for (const item of ul.children as Iterable<HTMLElement>) {
      item.style.removeProperty("--scale");
      item.style.removeProperty("--shift");
    }
  }

  return (
    <ul ref={list} onPointerMove={follow} onPointerLeave={settle} className="dock pointer-events-auto relative flex items-center gap-1 p-1.5">
      {children}
    </ul>
  );
}
