import { createFileRoute } from "@tanstack/react-router";

import TreeMap from "@/modules/home/tree-map";

export const Route = createFileRoute("/")({
  ssr: false,
  pendingComponent: () => <p>Loading configurations...</p>,
  errorComponent: ({ error }) => (
    <p>Couldn't load configurations: {error instanceof Error ? error.message : "Unknown error"}</p>
  ),
  component: TreeMap,
});
