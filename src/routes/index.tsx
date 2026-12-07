import { createFileRoute } from "@tanstack/react-router";

import TreeMap from "@/modules/home/tree-map";

export const Route = createFileRoute("/")({
  ssr: false,
  component: TreeMap,
});
