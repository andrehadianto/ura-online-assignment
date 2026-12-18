import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

import { HomeError } from "@/modules/home/home-error";
import { HomeSkeleton } from "@/modules/home/home-skeleton";

export const Route = createFileRoute("/")({
  ssr: false,
  // /?config=<id> is a share link.
  validateSearch: (search): { config?: string } => ({
    config: typeof search.config === "string" ? search.config : undefined,
  }),
  pendingComponent: HomeSkeleton,
  errorComponent: HomeError,
  // ArcGIS is ~5 MB. The route is ssr:false, so the server never renders the map: compiling it out of
  // the server build keeps the Worker under Cloudflare's 3 MB free-plan limit.
  component: import.meta.env.SSR
    ? () => null
    : lazyRouteComponent(() => import("@/modules/home/tree-map")),
});
