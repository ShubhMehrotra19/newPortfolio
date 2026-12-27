"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/crescent/button";
import { Input } from "@/components/crescent/input";
import { Textarea } from "@/components/crescent/textarea";
import { LinkButton } from "@/components/link-button";
import { Truck } from "@/components/truck";
import { site } from "@/lib/site";

const road = 148; // The width the button gains while the truck is out.
const gap = 16;

type Phase = "ready" | "loading" | "driving" | "leaving" | "sent" | "closing";
type Problem = { reason: string; mail: string };

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** "Email me". It opens into a mail, and once that's sent, a truck takes it away. */
export function EmailMe() {
  const button = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const moving = useRef(false);
  const pushed = useRef<Animation | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [problem, setProblem] = useState<Problem | null>(null);

  /** Lines the mail up with the button's left edge, as wide as the headline, and returns the button's place inside it. */
  function place() {
    const box = dialog.current!;
    const from = button.current!.getBoundingClientRect();
    const column = button.current!.closest("main")!.clientWidth;
    const headline = document.createRange();
    headline.selectNodeContents(document.querySelector("h1")!);
    const wide = matchMedia("(min-width: 40rem)").matches;
    box.style.width = `${wide ? Math.min(column, headline.getBoundingClientRect().width) : column}px`;
    const top = Math.max(gap, Math.min(from.top - gap, innerHeight - box.offsetHeight - gap));
    box.style.left = `${from.left}px`;
    box.style.top = `${top}px`;
    box.style.setProperty("--y", `${from.top - top}px`);
    box.style.setProperty("--w", `${from.width}px`);
    box.style.setProperty("--h", `${from.height}px`);
    return { y: from.top - top, width: from.width, height: from.height };
  }

  /**
   * Opens the button into the mail: first to the right, pushing its neighbor out, then up and down.
   * Folding back is the same in reverse. `extra` is the road's width, when the truck is out.
   */
  async function fold(way: "out" | "back", extra = 0) {
    const box = dialog.current!;
    const spot = place();
    if (isStill()) return;
    const opening = way === "out";
    const below = box.offsetHeight - spot.y - spot.height;
    const push = box.offsetWidth - spot.width;
    const total = opening ? 820 : 640;
    const stretch = 0.5; // The part of the time spent going sideways.
    const ease = "cubic-bezier(0.5, 0, 0.15, 1)";
    const play = (part: Element, frames: Keyframe[], options: KeyframeAnimationOptions = {}) => {
      const steps = opening ? frames : frames.map((frame) => ({ ...frame, offset: 1 - Number(frame.offset) })).reverse();
      return part.animate(steps, { duration: total, fill: "both", ...options });
    };
    const moves = [
      play(box, [
        { offset: 0, easing: ease, clipPath: `inset(${spot.y}px ${push - extra}px ${below}px 0 round 8px)` },
        { offset: stretch, easing: ease, clipPath: `inset(${spot.y}px 0px ${below}px 0 round 8px)` },
        { offset: 1, easing: ease, clipPath: "inset(0px 0px 0px 0 round 16px)" },
      ]),
      play(box, [{ offset: 0, opacity: 0 }, { offset: 1, opacity: 1 }], { pseudoElement: "::backdrop" }),
      // The button's color and words stay until it is fully stretched. Then the mail's words come in.
      play(box.querySelector(".mail-face")!, [
        { offset: 0, opacity: 1 },
        { offset: stretch, opacity: 1 },
        { offset: 0.72, opacity: 0 },
        { offset: 1, opacity: 0 },
      ]),
      play(form.current!, [{ offset: 0, opacity: 0 }, { offset: 0.7, opacity: 0 }, { offset: 1, opacity: 1 }]),
    ];
    const neighbor = button.current!.parentElement!.nextElementSibling;
    if (neighbor) {
      const shown = extra && matchMedia("(max-width: 30rem)").matches ? 0 : 1; // No room beside the road.
      moves.push(
        play(neighbor, [
          { offset: 0, easing: ease, opacity: shown, transform: `translateX(${extra}px)` },
          { offset: stretch, opacity: 0, transform: `translateX(${push}px)` },
          { offset: 1, opacity: 0, transform: `translateX(${push}px)` },
        ])
      );
      pushed.current = moves[moves.length - 1];
    }
    await Promise.allSettled(moves.map((move) => move.finished));
  }

  async function open(extra = 0) {
    if (moving.current || dialog.current?.open) return;
    moving.current = true;
    dialog.current!.showModal();
    await fold("out", extra);
    moving.current = false;
  }

  async function close(extra = 0) {
    moving.current = true;
    const before = pushed.current;
    await fold("back", extra);
    dialog.current?.close();
    dialog.current?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    before?.cancel();
    pushed.current?.cancel();
    moving.current = false;
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (moving.current) return;
    const data = new FormData(form.current!);
    const mail = { from: String(data.get("from")), message: String(data.get("message")) };
    setProblem(null);
    setPhase("loading");
    const answer = fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(15_000),
    }).then((response) => response.status, () => 0);

    await close(road);
    await wait(1100);
    setPhase("driving");
    const [status] = await Promise.all([answer, wait(1800)]);

    if (status !== 204) {
      const next: Problem = {
        reason:
          status === 400
            ? "Check your email address, then send it again."
            : status === 429
              ? "That’s a few mails in a row. Wait ten minutes, or use your own mail app."
              : "It didn’t send. Your words are still here, so try again or use your own mail app.",
        mail: `mailto:${site.email}?body=${encodeURIComponent(mail.message)}`,
      };
      // The message has to be in the mail before it is measured and opened.
      flushSync(() => {
        setPhase("ready");
        setProblem(next);
      });
      open(road);
      return;
    }
    setPhase("leaving");
    await wait(isStill() ? 0 : 750);
    form.current?.reset();
    setPhase("sent");
    await wait(2200);
    setPhase("closing");
    await wait(isStill() ? 0 : 420);
    setPhase("ready");
  }

  useEffect(() => {
    const follow = () => {
      if (dialog.current?.open && !moving.current) place();
    };
    addEventListener("resize", follow);
    return () => removeEventListener("resize", follow);
  }, []);

  return (
    <div className="mailer relative" data-phase={phase}>
      <LinkButton
        ref={button}
        href={`mailto:${site.email}`}
        aria-disabled={phase !== "ready" || undefined}
        onClick={(event: MouseEvent) => {
          event.preventDefault();
          if (phase === "ready") open();
        }}
      >
        Email me
      </LinkButton>

      {phase !== "ready" && (
        <div aria-hidden className="mail-pill absolute top-0 left-0 h-12 overflow-hidden rounded-cr bg-cr-primary px-4 leading-12 font-semibold whitespace-nowrap text-cr-on-primary sm:px-5">
          Email me
          <Truck />
        </div>
      )}
      <span role="status" className="sr-only">
        {["loading", "driving", "leaving"].includes(phase) ? "Sending your email" : phase === "sent" ? "Your email is sent" : ""}
      </span>

      <dialog
        ref={dialog}
        aria-label={`Email ${site.name}`}
        onCancel={(event) => {
          event.preventDefault();
          if (!moving.current) close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !moving.current) close();
        }}
        className="mail fixed m-0 max-h-none max-w-none overflow-hidden bg-transparent p-0 text-base text-ink"
      >
        <div className="mail-sheet overflow-y-auto">
        <form ref={form} onSubmit={send} className="relative space-y-5 p-5 sm:p-6">
          <button
            type="button"
            aria-label="Close"
            onClick={() => !moving.current && close()}
            className="cr-focus absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-soft"
          >
            <X aria-hidden className="size-5" />
          </button>
          <div className="grid gap-5 sm:grid-cols-2 sm:pr-10">
            <p>
              <span className="block text-sm font-semibold">To</span>
              <mark className="mt-1.5 inline-block whitespace-nowrap sm:mt-3">{site.email}</mark>
            </p>
            <Input label="Your email" name="from" type="email" autoComplete="email" maxLength={254} required autoFocus className="h-11 sm:text-base" />
          </div>
          <Textarea label="Message" name="message" rows={4} maxLength={5000} required className="max-h-52 min-h-28 resize-none sm:text-base" />
          {problem && (
            <p role="alert">
              {problem.reason}{" "}
              <a href={problem.mail} className="link">
                Open my mail app
              </a>
            </p>
          )}
          <Button type="submit" size="lg">
            Send
          </Button>
        </form>
        </div>
        <div aria-hidden className="mail-face pointer-events-none absolute inset-0 bg-cr-primary font-semibold text-cr-on-primary">
          <span>Email me</span>
        </div>
      </dialog>
    </div>
  );
}
