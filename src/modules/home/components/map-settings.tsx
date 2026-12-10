import type { ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";

import { Controller, useWatch } from "react-hook-form";

import { ColorInput } from "@/common/components/fields/color-input";
import { Select } from "@/common/components/fields/select";
import { Switch } from "@/common/components/fields/switch";
import { TextInput } from "@/common/components/fields/text-input";
import { Tag } from "@/common/components/tags";
import { Configuration, NUMERIC_FIELDS } from "@/common/schemas/configs";

type ColorConfig = NonNullable<Configuration["symbolConfig"]["color"]>;
type SizeConfig = NonNullable<Configuration["symbolConfig"]["size"]>;

const DEFAULT_COLOR: ColorConfig = {
  field: "Height",
  stops: [
    { value: 0, color: "#ffffff" },
    { value: 100, color: "#00fd00" },
  ],
};
const DEFAULT_SIZE: SizeConfig = {
  field: "Height",
  stops: [
    { value: 0, size: 4 },
    { value: 100, size: 24 },
  ],
};

const STOPS = [0, 1] as const; // ponytail: min/max only, matches the mock. useFieldArray if more stops are needed

type SectionProps = {
  title: string;
  description: string;
  enabled: boolean;
  changed: boolean;
  onToggle: (on: boolean) => void;
  children: ReactNode;
};

const Section = ({ title, description, enabled, changed, onToggle, children }: SectionProps) => (
  <section className="space-y-3 py-4">
    <header className="flex items-start justify-between gap-3">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          {title}
          {changed && <Tag tone="accent">Changed</Tag>}
        </h3>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <Switch label={`Enable ${title.toLowerCase()}`} checked={enabled} onChange={onToggle} />
    </header>
    {enabled && children}
  </section>
);

export const MapSettings = ({ form }: { form: UseFormReturn<Configuration> }) => {
  const { register, setValue, control, formState } = form;
  const { errors, dirtyFields } = formState;
  const color = useWatch({ control, name: "symbolConfig.color" });
  const size = useWatch({ control, name: "symbolConfig.size" });

  return (
    <div className="divide-y divide-slate-200">
      <Section
        title="Colour"
        description="Continuous ramp across a numeric field"
        enabled={!!color?.field}
        changed={!!dirtyFields.symbolConfig?.color}
        onToggle={(on) =>
          setValue("symbolConfig.color", on ? DEFAULT_COLOR : undefined, { shouldDirty: true })
        }
      >
        <Select
          label="Field"
          options={NUMERIC_FIELDS}
          error={errors.symbolConfig?.color?.field?.message}
          {...register("symbolConfig.color.field")}
        />
        <div
          aria-hidden
          className="h-3 rounded"
          style={{
            background: `linear-gradient(to right, ${color?.stops[0]?.color}, ${color?.stops[1]?.color})`,
          }}
        />
        {STOPS.map((i) => (
          <div key={i} className="grid grid-cols-2 gap-3">
            <TextInput
              label={i ? "Max value" : "Min value"}
              type="number"
              error={errors.symbolConfig?.color?.stops?.[i]?.value?.message}
              {...register(`symbolConfig.color.stops.${i}.value`, { valueAsNumber: true })}
            />
            <Controller
              control={control}
              name={`symbolConfig.color.stops.${i}.color`}
              render={({ field, fieldState }) => (
                <ColorInput
                  label="Colour"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
          </div>
        ))}
      </Section>

      <Section
        title="Size"
        description="Scale points by a numeric field"
        enabled={!!size?.field}
        changed={!!dirtyFields.symbolConfig?.size}
        onToggle={(on) =>
          setValue("symbolConfig.size", on ? DEFAULT_SIZE : undefined, { shouldDirty: true })
        }
      >
        <Select
          label="Field"
          options={NUMERIC_FIELDS}
          error={errors.symbolConfig?.size?.field?.message}
          {...register("symbolConfig.size.field")}
        />
        {STOPS.map((i) => (
          <div key={i} className="grid grid-cols-2 gap-3">
            <TextInput
              label={i ? "Max value" : "Min value"}
              type="number"
              error={errors.symbolConfig?.size?.stops?.[i]?.value?.message}
              {...register(`symbolConfig.size.stops.${i}.value`, { valueAsNumber: true })}
            />
            <TextInput
              label={i ? "Max size" : "Min size"}
              type="number"
              suffix="px"
              error={errors.symbolConfig?.size?.stops?.[i]?.size?.message}
              {...register(`symbolConfig.size.stops.${i}.size`, { valueAsNumber: true })}
            />
          </div>
        ))}
      </Section>
    </div>
  );
};
