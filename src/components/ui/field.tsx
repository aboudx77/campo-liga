import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";

export const fieldControlStyles =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-[inset_0_1px_0_rgba(17,19,24,0.02)] outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-2 focus:ring-ink/10 disabled:cursor-not-allowed disabled:bg-stage disabled:text-muted";

type FieldProps = {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optionalLabel?: string;
  children: ReactNode;
  className?: string;
};

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  optionalLabel,
  children,
  className,
}: FieldProps) {
  const descriptionId = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 text-sm font-medium text-ink">
        <span>
          {label}
          {required ? <span className="ms-1 text-accent">*</span> : null}
        </span>
        {!required && optionalLabel ? (
          <span className="text-[11px] font-normal text-muted">{optionalLabel}</span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={descriptionId} className="text-xs font-medium text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={descriptionId} className="text-xs leading-6 text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function fieldAria(htmlFor: string, hint?: string, error?: string) {
  const describedBy = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined;
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  } as const;
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldControlStyles, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldControlStyles, "min-h-28 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldControlStyles, "appearance-none pe-10", className)} {...props}>
      {children}
    </select>
  );
}
