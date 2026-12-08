import type { ComponentProps, ReactNode, ToggleEvent } from "react";

import { useId, useRef } from "react";
import { type VariantProps, tv } from "tailwind-variants";

type PopoverProps = { label: string; trigger: ReactNode; className?: string; children: ReactNode };

// Native popover API: top layer, Esc and click-outside close for free.
// ponytail: positioned once on open (below the trigger, right-aligned), doesn't follow scroll.
// Swap for CSS anchor positioning once Firefox ships it.
export const Popover = ({ label, trigger, className, children }: PopoverProps) => {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const position = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== "open" || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    e.currentTarget.style.top = `${rect.bottom + 4}px`;
    e.currentTarget.style.right = `${window.innerWidth - rect.right}px`;
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={id}
        aria-label={label}
        className={className}
      >
        {trigger}
      </button>
      <div
        id={id}
        popover="auto"
        onBeforeToggle={position}
        // Close after any item is clicked.
        onClick={(e) =>
          (e.target as HTMLElement).closest("button") && e.currentTarget.hidePopover()
        }
        className="inset-auto m-0 min-w-36 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
      >
        {children}
      </div>
    </>
  );
};

const menuItem = tv({
  base: "block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-hover",
  variants: {
    tone: {
      neutral: "text-slate-900",
      danger: "text-red-600 hover:bg-red-50",
    },
  },
  defaultVariants: { tone: "neutral" },
});

type MenuItemProps = ComponentProps<"button"> & VariantProps<typeof menuItem>;

export const MenuItem = ({ tone, className, type = "button", ...props }: MenuItemProps) => (
  <button type={type} className={menuItem({ tone, className })} {...props} />
);
