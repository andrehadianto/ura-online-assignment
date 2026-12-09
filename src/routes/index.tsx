import { createFileRoute } from "@tanstack/react-router";

import { HomeError } from "@/modules/home/home-error";
import { HomeSkeleton } from "@/modules/home/home-skeleton";
import TreeMap from "@/modules/home/tree-map";

export const Route = createFileRoute("/")({
  ssr: false,
  // /?config=<id> is a share link.
  validateSearch: (search): { config?: string } => ({
    config: typeof search.config === "string" ? search.config : undefined,
  }),
  pendingComponent: HomeSkeleton,
  errorComponent: HomeError,
  component: TreeMap,
});
