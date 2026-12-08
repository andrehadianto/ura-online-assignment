import { useSuspenseQuery } from "@tanstack/react-query";

import type { SavedConfig } from "@/common/types/config";

export type ConfigsParams = {
  kind?: SavedConfig["kind"];
  visibility?: SavedConfig["visibility"];
};

export const useConfigs = (params: ConfigsParams = {}) => {
  return useSuspenseQuery({
    queryKey: ["configs", params],
    queryFn: async (): Promise<SavedConfig[]> => {
      const search = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);

      const res = await fetch(search.size ? `/configs?${search}` : "/configs");
      if (!res.ok) throw new Error(`GET /configs failed: ${res.status}`);
      return res.json();
    },
  });
};
