import { createFileRoute } from "@tanstack/react-router";

import TreeMap from "@/modules/home/tree-map";

export const Route = createFileRoute("/")({
  ssr: false,
  // /?config=<id> is a share link.
  validateSearch: (search): { config?: string } => ({
    config: typeof search.config === "string" ? search.config : undefined,
  }),
  pendingComponent: () => <p>Loading configurations...</p>,
  errorComponent: ({ error }) => (
    <p>Couldn't load configurations: {error instanceof Error ? error.message : "Unknown error"}</p>
  ),
  component: TreeMap,
});
