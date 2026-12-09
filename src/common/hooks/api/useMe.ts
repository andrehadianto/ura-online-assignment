import { useSuspenseQuery } from "@tanstack/react-query";

import type { Me } from "@/common/types/config";

export const useMe = () =>
  useSuspenseQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<Me> => {
      const res = await fetch("/me");
      if (!res.ok) throw new Error(`GET /me failed: ${res.status}`);
      return res.json();
    },
  });
