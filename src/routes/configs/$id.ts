import { createFileRoute } from "@tanstack/react-router";

import { configurationPatchSchema } from "@/common/schemas/configs";
import { deleteConfig, updateConfig } from "@/server/config-store";

export const Route = createFileRoute("/configs/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { id } = params;
        return new Response("Hello world" + id);
      },

      PATCH: async ({ params, request }) => {
        const body = await request.json().catch(() => null);
        const parsed = configurationPatchSchema.safeParse(body);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });

        // TODO(cookie): replace "mock-device" with getDeviceId()
        const updated = updateConfig(params.id, "mock-device", parsed.data);
        return updated ? Response.json(updated) : new Response("Not found", { status: 404 });
      },

      // TODO(cookie): replace "mock-device" with getDeviceId()
      DELETE: async ({ params }) =>
        deleteConfig(params.id, "mock-device")
          ? new Response(null, { status: 204 })
          : new Response("Not found", { status: 404 }),
    },
  },
});
