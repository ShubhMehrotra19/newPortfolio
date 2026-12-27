"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/crescent/lib/cn";
import { control, Field, useField, type FieldProps } from "@/components/crescent/lib/field";

export type TextareaProps = ComponentProps<"textarea"> & FieldProps;

/** Grows with its text where the browser can, then scrolls. */
export function Textarea({ label, hint, error, id, className, ...props }: TextareaProps) {
  const field = useField({ id, hint, error, describedBy: props["aria-describedby"] });
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <textarea
        rows={4}
        {...props}
        {...field.control}
        aria-invalid={field.control["aria-invalid"] ?? props["aria-invalid"]}
        id={field.id}
        className={cn(control, "field-sizing-content max-h-80 min-h-24 resize-y py-2 leading-relaxed", className)}
      />
    </Field>
  );
}
