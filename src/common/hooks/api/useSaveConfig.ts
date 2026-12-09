import { useMutation, useQueryClient } from "@tanstack/react-query";

// { save: true } adds someone else's published config to my Saved configs, false removes it.
export const useSaveConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, save }: { id: string; save: boolean }) => {
      const res = await fetch(`/configs/${id}/save`, { method: save ? "PUT" : "DELETE" });
      if (!res.ok)
        throw new Error(`${save ? "PUT" : "DELETE"} /configs/${id}/save failed: ${res.status}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["configs"] }),
  });
};
