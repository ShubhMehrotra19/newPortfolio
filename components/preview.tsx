"use client";

import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ProjectLink } from "@/components/project-link";
import { Screenshot } from "@/components/screenshot";
import { site, type Project } from "@/lib/site";

/** A project's picture. Where the site allows it, the picture opens into the real thing. */
export function Preview({ project, eager }: { project: Project; eager?: boolean }) {
  const card = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);
  const [settled, setSettled] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // The projects refuse every other address, such as localhost. Only read once open, so never on the server.
  const allowed = open && location.origin === site.url;

  /** Moves the window between the picture's place on the page and its own. */
  function travel(way: "out" | "back") {
    const box = dialog.current;
    if (!box || !card.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
    const from = card.current.getBoundingClientRect();
    const to = box.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    const timing = { duration: way === "out" ? 750 : 500, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "both" } as const;
    const order = <T,>(small: T, big: T) => (way === "out" ? [small, big] : [big, small]);
    box.animate(order({ opacity: 0 }, { opacity: 1 }), { ...timing, pseudoElement: "::backdrop" });
    const move = box.animate(
      order({ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})` }, { transform: "none" }),
      timing
    );
    return move.finished.then(() => undefined, () => undefined);
  }

  async function show() {
    flushSync(() => setOpen(true));
    dialog.current?.showModal();
    await travel("out");
    if (!closing.current) setSettled(true);
  }

  async function hide() {
    if (closing.current) return;
    closing.current = true;
    setSettled(false);
    dialog.current?.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
    await travel("back");
    dialog.current?.close();
  }

  function reset() {
    dialog.current?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    closing.current = false;
    setOpen(false);
    setSettled(false);
    setLoaded(false);
  }

  return (
    <div ref={card} className="relative">
      <Screenshot src={project.image} alt={project.alt} eager={eager} />
      <ProjectLink name={project.name} url={project.url} users={project.users} onOpen={project.live ? show : undefined} />
      {project.live && (
          <dialog
            ref={dialog}
            aria-label={`${project.name}, live`}
            onCancel={(event) => {
              event.preventDefault();
              hide();
            }}
            onClose={reset}
            onClick={(event) => event.target === event.currentTarget && hide()}
            className="live-window m-auto max-h-none max-w-none overflow-visible bg-transparent text-ink"
          >
            {open && (
              <>
                <button
                  type="button"
                  aria-label={`Close ${project.name}`}
                  onClick={hide}
                  className="live-close absolute top-0 left-full ml-3 grid size-11 cursor-pointer place-items-center rounded-full"
                >
                  <X aria-hidden className="size-5" />
                </button>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Open ${project.name} in a new tab`}
                  className="live-close absolute top-14 left-full ml-3 grid size-11 place-items-center rounded-full"
                >
                  <ArrowUpRight aria-hidden className="size-5" />
                </a>
                <div className="relative size-full overflow-hidden rounded-xl bg-softer">
                  <Image src={project.image} alt="" sizes="(min-width: 55rem) 52rem, calc(100vw - 2.5rem)" className="h-auto w-full" />
                  {allowed ? (
                    <iframe
                      src={project.url}
                      title={`${project.name}, live`}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      allow="clipboard-write"
                      onLoad={() => setLoaded(true)}
                      data-shown={(settled && loaded) || undefined}
                      className="live-content absolute inset-0 size-full border-0"
                    />
                  ) : (
                    <p
                      data-shown={settled || undefined}
                      className="live-content absolute inset-0 grid place-items-center bg-softer p-8 text-center text-lg text-balance"
                    >
                      {project.name} only opens here on {new URL(site.url).host}. For now, use the arrow beside this window.
                    </p>
                  )}
                </div>
                <span role="status" className="sr-only">
                  {allowed && (loaded ? `${project.name} is ready` : `Loading ${project.name}`)}
                </span>
              </>
            )}
          </dialog>
      )}
    </div>
  );
}
