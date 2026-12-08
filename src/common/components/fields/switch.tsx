import { tv } from "tailwind-variants";

const switchStyles = tv({
  slots: {
    track: "relative inline-flex h-5 w-9 shrink-0 rounded-full bg-slate-300 transition-colors",
    thumb: "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
  },
  variants: {
    checked: {
      true: { track: "bg-slate-900", thumb: "translate-x-4" },
    },
  },
});

type SwitchProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export const Switch = ({ label, checked, onChange }: SwitchProps) => {
  const { track, thumb } = switchStyles({ checked });
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={track()}
    >
      <span className={thumb()} />
    </button>
  );
};
