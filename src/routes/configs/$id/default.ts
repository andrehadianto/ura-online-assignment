import { createFileRoute } from "@tanstack/react-router";

import { setDefault } from "@/server/config-store";

export const Route = createFileRoute("/configs/$id/default")({
  server: {
    handlers: {
      // TODO(cookie): replace "mock-device" with getDeviceId()
      PUT: async ({ params }) =>
        setDefault(params.id, "mock-device")
          ? new Response(null, { status: 204 })
          : new Response("Not found", { status: 404 }),
    },
  },
});
