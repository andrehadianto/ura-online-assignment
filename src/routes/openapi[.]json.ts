import { createFileRoute } from "@tanstack/react-router";

import { openapi } from "@/server/openapi";

export const Route = createFileRoute("/openapi.json")({
  server: { handlers: { GET: () => Response.json(openapi) } },
});
