import { createFileRoute } from "@tanstack/react-router";

import { configurationCreateSchema } from "@/common/schemas/configs";
import { createConfig, listConfigs } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

export const Route = createFileRoute("/configs/")({
  server: {
    handlers: {
      GET: async () => Response.json(await listConfigs(await getDeviceId())),

      POST: async ({ request }) => {
        const body = await request.json().catch(() => null);
        const parsed = configurationCreateSchema.safeParse(body);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });

        const created = await createConfig(await getDeviceId(), parsed.data);
        return Response.json(created, { status: 201 });
      },
    },
  },
});
