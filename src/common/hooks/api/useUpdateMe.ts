import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { Me } from "@/common/types/config";

export const useUpdateMe = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nickname: string) => {
      const res = await fetch("/me", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nickname }),
      });
      if (!res.ok) throw new Error(`PATCH /me failed: ${res.status}`);
      return res.json() as Promise<Me>;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["me"] }),
        queryClient.invalidateQueries({ queryKey: ["configs"] }),
      ]),
  });
};
