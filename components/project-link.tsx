"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Count } from "@/components/count";
import { beat, createWater, type Water } from "@/lib/water";

const pull = 130; // How close, in pixels, before the circle catches the cursor.
const roomy = "(hover: hover) and (pointer: fine) and (min-width: 64rem)"; // Same as .project-link in globals.css.

/**
 * Makes a project's picture its link. Under a mouse or keyboard focus, the picture turns to
 * grainy black and white water around a pulsing circle that draws the cursor in.
 * Phones and tablets get a small mark in the corner instead.
 */
export function ProjectLink({ name, url, users, onOpen }: { name: string; url: string; users?: number; onOpen?: () => void }) {
  const [on, setOn] = useState(false);
  const button = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const circle = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const water = useRef<Water | null>(null);
  const scene = useRef({ on: false, frame: 0, start: 0, last: 0, amount: 0, x: 0, y: 0, dotX: 0, dotY: 0, leanX: 0, leanY: 0, mouse: false });

  useEffect(() => {
    const { current } = scene;
    return () => cancelAnimationFrame(current.frame);
  }, []);

  function step(now: number) {
    const s = scene.current;
    const box = button.current;
    if (!box || !circle.current || !cursor.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seconds = (now - s.start) / 1000;
    const passed = Math.min((now - s.last) / 1000, 0.05);
    s.last = now;
    // Moves a value part of the way to its goal, at the same speed on any screen.
    const ease = (from: number, to: number, speed: number) => (still ? to : to + (from - to) * Math.exp(-speed * passed));

    s.amount = ease(s.amount, s.on ? 1 : 0, 7);
    if (!s.on && s.amount < 0.01) s.amount = 0;
    water.current?.draw(seconds, s.amount, !still);
    if (canvas.current) canvas.current.style.visibility = s.amount && water.current ? "visible" : "hidden";

    const near = s.mouse && Math.hypot(s.x, s.y) < pull;
    box.toggleAttribute("data-near", s.on && near);
    s.leanX = ease(s.leanX, near ? s.x * 0.28 : 0, 10);
    s.leanY = ease(s.leanY, near ? s.y * 0.28 : 0, 10);
    // Caught, the dot settles in the circle. Free, it trails the mouse closely.
    s.dotX = ease(s.dotX, near ? s.leanX : s.x, near ? 14 : 30);
    s.dotY = ease(s.dotY, near ? s.leanY : s.y, near ? 14 : 30);
    const swell = still ? 1 : 1 + 0.07 * Math.cos((seconds / beat) * 2 * Math.PI);
    circle.current.style.transform = `translate(${s.leanX}px, ${s.leanY}px) scale(${swell * (0.7 + 0.3 * s.amount)})`;
    circle.current.style.opacity = String(s.amount);
    cursor.current.style.transform = `translate(${s.dotX}px, ${s.dotY}px)`;

    if (still || (!s.on && !s.amount)) s.frame = 0;
    else s.frame = requestAnimationFrame(step);
  }

  function wake() {
    const s = scene.current;
    if (s.frame) return;
    s.last = performance.now();
    if (!s.amount) s.start = s.last;
    s.frame = requestAnimationFrame(step);
  }

  function enter() {
    if (!matchMedia(roomy).matches) return;
    setOn(true);
    const picture = button.current?.parentElement?.querySelector("img");
    if (!water.current && canvas.current && picture?.complete && picture.naturalWidth) {
      water.current = createWater(canvas.current, picture);
    }
    // Without WebGL, CSS makes the picture gray instead.
    button.current?.toggleAttribute("data-plain", !water.current);
    button.current?.setAttribute("data-on", "");
    scene.current.on = true;
    wake();
  }

  function leave() {
    setOn(false);
    button.current?.removeAttribute("data-on");
    scene.current.on = false;
    scene.current.mouse = false;
    wake();
  }

  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !button.current) return;
    const s = scene.current;
    const box = button.current.getBoundingClientRect();
    s.x = event.clientX - box.left - box.width / 2;
    s.y = event.clientY - box.top - box.height / 2;
    if (!s.mouse) {
      s.mouse = true;
      s.dotX = s.x;
      s.dotY = s.y;
    }
    wake();
  }

  return (
    <a
      ref={button}
      href={url}
      target="_blank"
      rel="noopener"
      aria-label={`Open ${name}${users ? `, ${users}+ users` : ""}${onOpen ? "" : ", in a new tab"}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        follow(event);
        enter();
      }}
      onPointerMove={follow}
      onPointerLeave={leave}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && enter()}
      onBlur={leave}
      onClick={(event) => {
        leave();
        // Small screens, and clicks with a key held, go to the site itself.
        if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !matchMedia(roomy).matches) return;
        event.preventDefault();
        onOpen();
      }}
      className="project-link cr-focus absolute inset-0 overflow-hidden rounded-xl"
    >
      <canvas ref={canvas} className="roomy invisible absolute inset-0 size-full" />
      <span className="roomy absolute inset-0 place-items-center">
        <span ref={circle} className={`live-circle grid place-items-center rounded-full opacity-0 ${users ? "live-count size-40" : "size-28"}`}>
          {users ? (
            <span className="relative flex flex-col items-center leading-tight font-semibold">
              <span className="text-3xl tracking-tight">
                <Count to={users} run={on} />
              </span>
              users
              <ArrowUpRight strokeWidth={1.75} className="mt-1 size-6" />
            </span>
          ) : (
            <ArrowUpRight strokeWidth={1.75} className="relative size-9" />
          )}
        </span>
      </span>
      <span className="roomy absolute inset-0 place-items-center">
        <span ref={cursor}>
          <span className="live-cursor block size-4 rounded-full" />
        </span>
      </span>
      <span className="project-mark absolute right-3 bottom-3 h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 font-semibold">
        {users && (
          <span>
            <Count to={users} /> users
          </span>
        )}
        <ArrowUpRight className="size-5" />
      </span>
    </a>
  );
}
