"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/crescent/lib/cn";
import { control, Field, useField, type FieldProps } from "@/components/crescent/lib/field";

export type InputProps = ComponentProps<"input"> & FieldProps;

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const field = useField({ id, hint, error, describedBy: props["aria-describedby"] });
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <input
        {...props}
        {...field.control}
        aria-invalid={field.control["aria-invalid"] ?? props["aria-invalid"]}
        id={field.id}
        className={cn(control, "h-10 pointer-coarse:h-11", className)}
      />
    </Field>
  );
}
