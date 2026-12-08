import { HexColorInput, HexColorPicker } from "react-colorful";

import { Popover } from "@/common/components/popover";

import { fieldBox } from "./field";

type ColorInputProps = {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  error?: string;
};

// Not wrapped in <Field>: clicks inside the picker would bubble to the <label> and toggle the trigger.
export const ColorInput = ({ label, value, onChange, error }: ColorInputProps) => (
  <div className="flex flex-col gap-1 text-xs text-slate-600">
    <span>{label}</span>
    <Popover
      label={`${label}: ${value}`}
      className={fieldBox({ invalid: !!error, className: "cursor-pointer" })}
      trigger={
        <>
          <span
            className="size-4 rounded border border-slate-300"
            style={{ backgroundColor: value }}
          />
          <span className="uppercase">{value}</span>
        </>
      }
    >
      <div className="space-y-2 p-1">
        <HexColorPicker color={value} onChange={onChange} />
        <HexColorInput
          aria-label={`${label} hex`}
          color={value}
          onChange={onChange}
          prefixed
          className={fieldBox({ className: "uppercase outline-none" })}
        />
      </div>
    </Popover>
    {error && <span className="text-red-600">{error}</span>}
  </div>
);
