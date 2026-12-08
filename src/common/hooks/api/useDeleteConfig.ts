import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/configs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`DELETE /configs/${id} failed: ${res.status}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["configs"] }),
  });
};
