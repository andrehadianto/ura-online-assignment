import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfigurationCreate } from "@/common/schemas/configs";
import { SavedConfig } from "@/common/types/config";

export const useCreateConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ConfigurationCreate) => {
      const res = await fetch(`/configs`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(`POST /configs failed: ${res.status}`);
      return res.json() as Promise<SavedConfig>;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["configs"] }),
  });
};
