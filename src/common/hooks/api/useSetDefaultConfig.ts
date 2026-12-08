import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useSetDefaultConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/configs/${id}/default`, { method: "PUT" });
      if (!res.ok) throw new Error(`PUT /configs/${id}/default failed: ${res.status}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["configs"] }),
  });
};
