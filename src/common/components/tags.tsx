import type { ComponentProps } from "react";

import { type VariantProps, tv } from "tailwind-variants";

const tag = tv({
  base: "rounded px-1.5 py-0.5 text-xs font-normal",
  variants: {
    tone: {
      neutral: "bg-slate-200 text-slate-700",
      info: "bg-blue-100 text-blue-700",
      accent: "bg-amber-100 text-amber-800",
    },
  },
  defaultVariants: { tone: "neutral" },
});

type TagProps = ComponentProps<"span"> & VariantProps<typeof tag>;

export const Tag = ({ tone, className, ...props }: TagProps) => (
  <span className={tag({ tone, className })} {...props} />
);
