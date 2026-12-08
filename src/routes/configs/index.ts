import { createFileRoute } from "@tanstack/react-router";

import { configurationCreateSchema } from "@/common/schemas/configs";
import { createConfig, listConfigs } from "@/server/config-store";

export const Route = createFileRoute("/configs/")({
  server: {
    handlers: {
      GET: async () => Response.json(listConfigs("mock-device")),

      POST: async ({ request }) => {
        const body = await request.json().catch(() => null);
        const parsed = configurationCreateSchema.safeParse(body);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });

        // TODO(cookie): replace "mock-device" with getDeviceId()
        const created = createConfig("mock-device", parsed.data);
        return Response.json(created, { status: 201 });
      },
    },
  },
});
