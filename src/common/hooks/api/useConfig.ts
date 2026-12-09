import { useQuery } from "@tanstack/react-query";

import type { SavedConfig } from "@/common/types/config";

// One config by id, for share links to configs that aren't in my list. Pass undefined to skip.
export const useConfig = (id: string | undefined) =>
  useQuery({
    queryKey: ["configs", "one", id],
    enabled: !!id,
    retry: false, // a 404 means private or deleted, retrying won't change that
    queryFn: async (): Promise<SavedConfig> => {
      const res = await fetch(`/configs/${id}`);
      if (!res.ok) throw new Error(`GET /configs/${id} failed: ${res.status}`);
      return res.json();
    },
  });
