import type { ComponentProps } from "react";

import { Field, fieldBox } from "./field";

type SelectProps = ComponentProps<"select"> & {
  label: string;
  hideLabel?: boolean;
  options: readonly string[];
  error?: string;
};

export const Select = ({ label, hideLabel, options, error, className, ...props }: SelectProps) => (
  <Field label={label} hideLabel={hideLabel} error={error} className={className}>
    <select aria-invalid={!!error} className={fieldBox({ invalid: !!error })} {...props}>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  </Field>
);
