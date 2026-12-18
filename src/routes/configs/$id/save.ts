import { createFileRoute } from "@tanstack/react-router";

import { saveConfig, unsaveConfig } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

// PUT saves someone else's published config to my list, DELETE removes it. Both are idempotent.
export const Route = createFileRoute("/configs/$id/save")({
  server: {
    handlers: {
      PUT: async ({ params }) =>
        (await saveConfig(params.id, await getDeviceId()))
          ? new Response(null, { status: 204 })
          : new Response("Not found", { status: 404 }),
      DELETE: async ({ params }) => {
        await unsaveConfig(params.id, await getDeviceId());
        return new Response(null, { status: 204 });
      },
    },
  },
});
