import { createFileRoute } from "@tanstack/react-router";

import { configurationPatchSchema } from "@/common/schemas/configs";
import { deleteConfig, getConfig, updateConfig } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

export const Route = createFileRoute("/configs/$id/")({
  server: {
    handlers: {
      // Private configs of other people 404, same as missing ones.
      GET: async ({ params }) => {
        const config = await getConfig(params.id, await getDeviceId());
        return config ? Response.json(config) : new Response("Not found", { status: 404 });
      },

      PATCH: async ({ params, request }) => {
        const body = await request.json().catch(() => null);
        const parsed = configurationPatchSchema.safeParse(body);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });

        const updated = await updateConfig(params.id, await getDeviceId(), parsed.data);
        return updated ? Response.json(updated) : new Response("Not found", { status: 404 });
      },

      DELETE: async ({ params }) =>
        (await deleteConfig(params.id, await getDeviceId()))
          ? new Response(null, { status: 204 })
          : new Response("Not found", { status: 404 }),
    },
  },
});
