import { createFileRoute } from "@tanstack/react-router";

import { setDefault } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

export const Route = createFileRoute("/configs/$id/default")({
  server: {
    handlers: {
      PUT: async ({ params }) =>
        (await setDefault(params.id, await getDeviceId()))
          ? new Response(null, { status: 204 })
          : new Response("Not found", { status: 404 }),
    },
  },
});
