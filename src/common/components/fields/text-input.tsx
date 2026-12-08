import type { ComponentProps } from "react";

import { Field, fieldBox } from "./field";

type TextInputProps = ComponentProps<"input"> & {
  label: string;
  hideLabel?: boolean;
  suffix?: string;
  error?: string;
};

export const TextInput = ({
  label,
  hideLabel,
  suffix,
  error,
  className,
  ...props
}: TextInputProps) => (
  <Field label={label} hideLabel={hideLabel} error={error} className={className}>
    <span className={fieldBox({ invalid: !!error })}>
      <input aria-invalid={!!error} className="min-w-0 flex-1 outline-none" {...props} />
      {suffix && <span className="text-slate-400">{suffix}</span>}
    </span>
  </Field>
);
