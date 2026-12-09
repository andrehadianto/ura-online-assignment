import * as z from "zod";

import { LANDSCAPE_TREE_FIELDS } from "@/libs/arcgis/constants";

const numberSchema = z.number({ error: "Enter a number" });

export const sizeStopSchema = z.object({
  value: numberSchema,
  size: numberSchema.positive("Must be more than 0"),
});

export const colorStopSchema = z.object({
  value: numberSchema,
  color: z.string().regex(/^#[0-9a-f]{6}$/i, "Select a color from the wheel"),
});

const ascending = {
  check: (c: { stops: { value: number }[] }) =>
    c.stops.every((s, i) => i === 0 || s.value > c.stops[i - 1].value),
  error: { error: "Must be more than the min value", path: ["stops", 1, "value"] },
};

export const landscapeTreeFieldSchema = z.enum(
  Object.keys(LANDSCAPE_TREE_FIELDS) as [
    keyof typeof LANDSCAPE_TREE_FIELDS,
    ...(keyof typeof LANDSCAPE_TREE_FIELDS)[],
  ],
  { error: "Pick a field from the list" },
);

const NUMERIC_TYPES: string[] = ["esriFieldTypeDouble", "esriFieldTypeInteger"];
export const NUMERIC_FIELDS = landscapeTreeFieldSchema.options.filter((f) =>
  NUMERIC_TYPES.includes(LANDSCAPE_TREE_FIELDS[f]),
);
export const numericFieldSchema = landscapeTreeFieldSchema.refine(
  (f) => NUMERIC_FIELDS.includes(f),
  "Pick a numeric field",
);
export const configNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(60, "Keep it under 60 characters");

export const configurationSchema = z.object({
  symbolConfig: z.object({
    size: z
      .object({
        field: numericFieldSchema,
        stops: z.array(sizeStopSchema).min(2, "Add at least 2 stops"),
      })
      .refine(ascending.check, ascending.error)
      .optional(),
    color: z
      .object({
        field: numericFieldSchema,
        stops: z.array(colorStopSchema).min(2, "Add at least 2 stops"),
      })
      .refine(ascending.check, ascending.error)
      .optional(),
  }),
  tableConfig: z.object({
    columns: z.array(landscapeTreeFieldSchema).min(1, "Show at least 1 column"),
  }),
});

export const configurationCreateSchema = z.object({
  name: configNameSchema,
  config: configurationSchema,
});

export const configurationPatchSchema = configurationCreateSchema
  .extend({
    visibility: z.enum(["private", "public"]),
  })
  .partial();

// GET /configs/public. Query strings arrive as text, hence coerce on offset.
export const browseQuerySchema = z.object({
  q: z.string().trim().max(60).default(""),
  sort: z.enum(["saves", "newest"]).default("saves"),
  offset: z.coerce.number().int().min(0).default(0),
});

export type SizeStop = z.infer<typeof sizeStopSchema>;
export type ColorStop = z.infer<typeof colorStopSchema>;
export type LandscapeTreeField = z.infer<typeof landscapeTreeFieldSchema>;
export type Configuration = z.infer<typeof configurationSchema>;
export type ConfigurationCreate = z.infer<typeof configurationCreateSchema>;
export type ConfigurationPatch = z.infer<typeof configurationPatchSchema>;
export type BrowseQuery = z.infer<typeof browseQuerySchema>;
