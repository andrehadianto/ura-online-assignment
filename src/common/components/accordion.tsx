import type { ReactNode } from "react";

import { useId, useState } from "react";

type AccordionState = {
  open: boolean;
  toggle: () => void;
  // Spread onto the header button / the content element. Wires up aria and visibility.
  triggerProps: {
    type: "button";
    onClick: () => void;
    "aria-expanded": boolean;
    "aria-controls": string;
  };
  panelProps: { id: string; hidden: boolean };
};

type AccordionProps = {
  defaultOpen?: boolean;
  children: (state: AccordionState) => ReactNode;
};

// Headless: owns open/closed and the aria wiring, renders no markup or styles of its own.
// <Accordion>{({ triggerProps, panelProps }) => <><button {...triggerProps} /><div {...panelProps} /></>}</Accordion>
export const Accordion = ({ defaultOpen = true, children }: AccordionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const toggle = () => setOpen((prev) => !prev);

  return children({
    open,
    toggle,
    triggerProps: { type: "button", onClick: toggle, "aria-expanded": open, "aria-controls": id },
    panelProps: { id, hidden: !open },
  });
};
