import { useId, type ReactNode } from "react";
import { cn } from "@/components/crescent/lib/cn";

/** What every form control has in common. */
export type FieldProps = {
  label: string;
  /** Help that stays visible while typing. */
  hint?: string;
  /** What is wrong and how to fix it. Marks the field as invalid. */
  error?: string;
};

/** The look of a box you type in or press. */
export const control =
  "cr-focus w-full min-w-0 rounded-cr border border-cr-control bg-cr-surface px-3 text-base text-cr-ink placeholder:text-cr-muted disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-cr-danger sm:text-sm";

/** Ties a control to its hint and error. Spread `control` on the control itself. */
export function useField({
  id,
  hint,
  error,
  describedBy,
}: {
  id?: string;
  hint?: string;
  error?: string;
  describedBy?: string;
}) {
  const generated = useId();
  const field = id ?? generated;
  const described = [error && `${field}-error`, hint && `${field}-hint`, describedBy].filter(Boolean);
  return {
    id: field,
    labelId: `${field}-label`,
    control: {
      "aria-invalid": error ? true : undefined,
      "aria-describedby": described.join(" ") || undefined,
    },
  };
}

/** The label above a control, and the error and hint below it. */
export function Field({
  id,
  label,
  hint,
  error,
  group = false,
  className,
  children,
}: FieldProps & {
  id: string;
  /** For a set of controls, or one that names itself with `labelId`. */
  group?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const labelStyle = "w-fit text-sm font-semibold wrap-anywhere text-cr-ink";
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      {group ? (
        <span id={`${id}-label`} className={labelStyle}>{label}</span>
      ) : (
        <label id={`${id}-label`} htmlFor={id} className={labelStyle}>{label}</label>
      )}
      {children}
      <FieldNotes id={id} hint={hint} error={error} />
    </div>
  );
}

export function FieldNotes({ id, hint, error, className }: { id: string; hint?: string; error?: string; className?: string }) {
  return (
    <>
      {error && (
        <p id={`${id}-error`} className={cn("text-sm font-medium wrap-anywhere text-cr-danger", className)}>{error}</p>
      )}
      {hint && (
        <p id={`${id}-hint`} className={cn("text-sm wrap-anywhere text-cr-muted", className)}>{hint}</p>
      )}
    </>
  );
}
