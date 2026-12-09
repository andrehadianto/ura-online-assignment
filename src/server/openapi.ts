import * as z from "zod";

import type { BrowsePage, Me, SavedConfig } from "@/common/types/config";

import {
  browseQuerySchema,
  configurationCreateSchema,
  configurationPatchSchema,
  configurationSchema,
} from "@/common/schemas/configs";
import { mePatchSchema } from "@/common/schemas/user";

// Response shapes are TS types, so they're restated here. The annotations make tsc fail if they drift.
const meSchema: z.ZodType<Me> = z.object({ nickname: z.string().nullable(), tag: z.string() });
const savedConfigSchema: z.ZodType<SavedConfig> = z.object({
  id: z.uuid(),
  name: z.string(),
  visibility: z.enum(["private", "public"]),
  isMine: z.boolean(),
  isDefault: z.boolean(),
  isSaved: z.boolean(),
  saveCount: z.int(),
  owner: z.string().meta({ example: "jtan#4f1a2b" }),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  config: configurationSchema,
});
const browsePageSchema: z.ZodType<BrowsePage> = z.object({
  items: z.array(savedConfigSchema),
  nextOffset: z.int().nullable(),
});

const registry = z.registry<{ id: string }>();
registry.add(savedConfigSchema, { id: "SavedConfig" });
registry.add(browsePageSchema, { id: "BrowsePage" });
registry.add(meSchema, { id: "Me" });
registry.add(configurationCreateSchema, { id: "ConfigurationCreate" });
registry.add(configurationPatchSchema, { id: "ConfigurationPatch" });
registry.add(mePatchSchema, { id: "MePatch" });

const { schemas } = z.toJSONSchema(registry, { uri: (id) => `#/components/schemas/${id}` });
// zod stamps $schema and $id on each one. Inside an OpenAPI document they only confuse $ref resolution.
for (const schema of Object.values(schemas)) {
  delete schema.$schema;
  delete schema.$id;
}

const ref = (id: string) => ({ $ref: `#/components/schemas/${id}` });
const json = (schema: object) => ({ content: { "application/json": { schema } } });
const ok = (description: string, schema?: object) => ({
  description,
  ...(schema && json(schema)),
});
const body = (id: string) => ({ required: true, ...json(ref(id)) });

const R400 = ok("Body or query failed validation. Lists the zod issues.", {
  type: "array",
  items: { type: "object" },
});
const R404 = ok("Not found, or not yours. Both look the same so private ids don't leak.");
const idParam = { name: "id", in: "path", required: true, schema: { type: "string" } };

// Query params come from the same zod schema the route parses with.
const browseQuery = z.toJSONSchema(browseQuerySchema, { io: "input" }) as {
  properties: Record<string, object>;
};
const browseParams = Object.entries(browseQuery.properties).map(([name, schema]) => ({
  name,
  in: "query",
  schema,
}));

// ponytail: paths are listed by hand. Fine at 9 routes; generate from the routes if it grows.
export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Configurable Trees API",
    version: "1.0.0",
    description:
      "Every request is tied to the httpOnly `device_id` cookie, which the server sets on the first call. Try it out from this page and your browser sends it for you.",
  },
  components: {
    schemas,
    securitySchemes: { device: { type: "apiKey", in: "cookie", name: "device_id" } },
  },
  security: [{ device: [] }],
  paths: {
    "/configs": {
      get: {
        tags: ["configs"],
        summary: "My list: my configs plus published ones I saved",
        responses: { 200: ok("My list", { type: "array", items: ref("SavedConfig") }) },
      },
      post: {
        tags: ["configs"],
        summary: "Create a config. It starts private.",
        requestBody: body("ConfigurationCreate"),
        responses: { 201: ok("Created", ref("SavedConfig")), 400: R400 },
      },
    },
    "/configs/public": {
      get: {
        tags: ["browse"],
        summary: "Browse published configs, 20 per page",
        parameters: browseParams,
        responses: { 200: ok("One page", ref("BrowsePage")), 400: R400 },
      },
    },
    "/configs/{id}": {
      parameters: [idParam],
      get: {
        tags: ["configs"],
        summary: "One config: mine, or anyone's published one",
        responses: { 200: ok("The config", ref("SavedConfig")), 404: R404 },
      },
      patch: {
        tags: ["configs"],
        summary: "Rename, edit, publish or unpublish. Owner only.",
        requestBody: body("ConfigurationPatch"),
        responses: { 200: ok("Updated", ref("SavedConfig")), 400: R400, 404: R404 },
      },
      delete: {
        tags: ["configs"],
        summary: "Delete. Owner only.",
        responses: { 204: ok("Deleted"), 404: R404 },
      },
    },
    "/configs/{id}/default": {
      parameters: [idParam],
      put: {
        tags: ["configs"],
        summary: "Make it my default. It must be in my list.",
        responses: { 204: ok("Set"), 404: R404 },
      },
    },
    "/configs/{id}/save": {
      parameters: [idParam],
      put: {
        tags: ["browse"],
        summary: "Save someone else's published config to my list",
        responses: { 204: ok("Saved"), 404: R404 },
      },
      delete: {
        tags: ["browse"],
        summary: "Remove a saved config from my list",
        responses: { 204: ok("Removed") },
      },
    },
    "/me": {
      get: {
        tags: ["me"],
        summary: "My name and tag",
        responses: { 200: ok("Me", ref("Me")) },
      },
      patch: {
        tags: ["me"],
        summary: "Change my name. Empty clears it.",
        requestBody: body("MePatch"),
        responses: { 200: ok("Me", ref("Me")), 400: R400 },
      },
    },
  },
};
