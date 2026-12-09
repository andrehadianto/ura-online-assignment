import { useInfiniteQuery } from "@tanstack/react-query";

import type { BrowseQuery } from "@/common/schemas/configs";
import type { BrowsePage } from "@/common/types/config";

// Pages of published configs. Key starts with "configs", so saving/unsaving refreshes the Save buttons too.
export const useBrowseConfigs = ({ q, sort }: Omit<BrowseQuery, "offset">) =>
  useInfiniteQuery({
    queryKey: ["configs", "public", { q, sort }],
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<BrowsePage> => {
      const search = new URLSearchParams({ q, sort, offset: String(pageParam) });
      const res = await fetch(`/configs/public?${search}`);
      if (!res.ok) throw new Error(`GET /configs/public failed: ${res.status}`);
      return res.json();
    },
    getNextPageParam: (last) => last.nextOffset ?? undefined,
  });
