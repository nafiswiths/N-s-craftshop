"use client";

import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

const base =
  "w-full min-h-11 rounded-2xl bg-white px-4 py-2.5 text-plum placeholder:text-plum-soft/60 ring-1 ring-pink-deep/40 transition focus:outline-none focus:ring-2 focus:ring-rose aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger";

type FieldProps = {
  label: string; error?: string; hint?: string; textarea?: boolean; children?: ReactNode; rows?: number;
  onChange?: (e: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange">;

export function Field({ label, error, hint, textarea, children, ...rest }: FieldProps) {
  const id = useId();
  const describedBy = [error ? `${id}-err` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label} {rest.required && <span className="text-rose" aria-hidden="true">*</span>}
      </label>
      {textarea ? (
        <textarea id={id} aria-invalid={!!error} aria-describedby={describedBy} className={`${base} min-h-24 resize-y`} {...(rest as unknown as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input id={id} aria-invalid={!!error} aria-describedby={describedBy} className={base} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-plum-soft">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}

export const inputClass = base;
