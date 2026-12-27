"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/crescent/lib/icons";
import { Button, type ButtonProps } from "@/components/crescent/button";

export type CopyButtonProps = Omit<ButtonProps, "children" | "onClick" | "busy"> & {
  /** What lands on the clipboard. */
  text: string;
  /** What the button says. Name the thing when several are in view: "Copy link". */
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
};

/** Copies text and says so. Says when the browser refused, too. */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn't copy",
  variant = "secondary",
  size = "sm",
  ...props
}: CopyButtonProps) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("ready"), 3000);
  }

  return (
    <Button {...props} variant={variant} size={size} onClick={copy}>
      <Icon name={state === "copied" ? "check" : state === "failed" ? "alert" : "copy"} />
      <span aria-live="polite">{state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label}</span>
    </Button>
  );
}
