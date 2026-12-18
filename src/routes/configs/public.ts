import { createFileRoute } from "@tanstack/react-router";

import { browseQuerySchema } from "@/common/schemas/configs";
import { browseConfigs } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

// GET /configs/public?q=tre&sort=saves|newest&offset=0 -> { items, nextOffset }
export const Route = createFileRoute("/configs/public")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const params = Object.fromEntries(new URL(request.url).searchParams);
        const parsed = browseQuerySchema.safeParse(params);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });
        return Response.json(await browseConfigs(await getDeviceId(), parsed.data));
      },
    },
  },
});
