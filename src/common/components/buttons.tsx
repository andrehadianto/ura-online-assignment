import type { ComponentProps } from "react";

import { type VariantProps, tv } from "tailwind-variants";

const button = tv({
  base: "inline-flex items-center justify-center gap-1 rounded-md font-medium disabled:opacity-50",
  variants: {
    variant: {
      solid: "bg-slate-800 text-white hover:bg-slate-700",
      outline: "border border-line hover:bg-hover",
      ghost: "hover:bg-hover",
      accent: "bg-amber-600 text-white hover:bg-amber-500",
    },
    size: {
      sm: "h-6 px-2 text-xs",
      md: "h-8 px-3 text-sm", // same height as fieldBox, so buttons sit level with inputs
    },
    loading: { true: "cursor-wait disabled:opacity-100" },
  },
  defaultVariants: { variant: "solid", size: "md" },
});

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof button>;

export const Button = ({
  variant,
  size,
  loading = false,
  disabled,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading}
    className={button({ variant, size, loading, className })}
    {...props}
  >
    {loading && (
      <span
        aria-hidden
        className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
      />
    )}
    {children}
  </button>
);
