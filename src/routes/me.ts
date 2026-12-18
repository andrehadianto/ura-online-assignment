import { createFileRoute } from "@tanstack/react-router";

import { mePatchSchema } from "@/common/schemas/user";
import { getMe, setNickname } from "@/server/config-store";
import { getDeviceId } from "@/server/device";

export const Route = createFileRoute("/me")({
  server: {
    handlers: {
      GET: async () => Response.json(await getMe(await getDeviceId())),

      PATCH: async ({ request }) => {
        const body = await request.json().catch(() => null);
        const parsed = mePatchSchema.safeParse(body);
        if (!parsed.success) return Response.json(parsed.error.issues, { status: 400 });

        return Response.json(await setNickname(await getDeviceId(), parsed.data.nickname));
      },
    },
  },
});
