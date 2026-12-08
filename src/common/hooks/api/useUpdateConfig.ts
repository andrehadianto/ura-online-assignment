import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfigurationPatch } from "@/common/schemas/configs";
import { SavedConfig } from "@/common/types/config";

export const useUpdateConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: ConfigurationPatch & { id: string }) => {
      const res = await fetch(`/configs/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error(`PATCH /configs/${id} failed: ${res.status}`);
      return res.json() as Promise<SavedConfig>;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["configs"] }),
  });
};
