import { createFileRoute } from "@tanstack/react-router";

import { listConfigs } from "@/server/config-store";

export const Route = createFileRoute("/configs/")({
  server: {
    handlers: {
      GET: async () => Response.json(listConfigs("mock-device")),

      // POST to create a new config
    },
  },
});
