import type { ReactNode } from "react";

import { tv } from "tailwind-variants";

import { cn } from "@/libs/cn";

// The bordered box shared by every input-like field.
export const fieldBox = tv({
  base: "flex w-full items-center gap-2 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus-within:ring-2 focus-within:ring-slate-400",
  variants: {
    invalid: { true: "border-red-500" },
  },
});

type FieldProps = {
  label: string;
  hideLabel?: boolean; // still read by screen readers, for fields whose placeholder says it all
  error?: string;
  className?: string;
  children: ReactNode;
};

export const Field = ({ label, hideLabel, error, className, children }: FieldProps) => (
  <label className={cn("flex flex-col gap-1 text-xs text-slate-600", className)}>
    <span className={cn(hideLabel && "sr-only")}>{label}</span>
    {children}
    {error && <span className="text-red-600">{error}</span>}
  </label>
);
