import type { ReactNode } from "react";

import { useEffect, useId, useRef } from "react";

import { Button } from "@/common/components/buttons";
import { cn } from "@/libs/cn";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
  children: ReactNode;
};

// Native <dialog>: focus trap, Esc, top layer and inert background for free.
// Children only mount while open, so whatever they fetch loads lazily.
export const Dialog = ({ open, onClose, title, subtitle, className, children }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // React bubbles "close" to parent components, so a nested dialog closing would close this one too.
      onClose={(e) => e.target === e.currentTarget && onClose()}
      // A click on the dialog element itself (not its content) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        "m-auto w-full max-w-160 rounded-xl border border-line bg-surface p-0 text-slate-900 shadow-2xl backdrop:bg-black/30",
        className,
      )}
    >
      {open && (
        <>
          <header className="flex items-center gap-2 px-6 pt-5 pb-3">
            <div className="flex-1">
              <h2 id={titleId} className="flex items-center gap-2 text-base font-semibold">
                {title}
              </h2>
              {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
            <Button variant="ghost" size="sm" aria-label="Close" onClick={onClose}>
              ✕
            </Button>
          </header>
          {children}
        </>
      )}
    </dialog>
  );
};

export const DialogFooter = ({ children }: { children: ReactNode }) => (
  <footer className="flex justify-end gap-2 border-t border-line bg-panel px-6 py-3">
    {children}
  </footer>
);
