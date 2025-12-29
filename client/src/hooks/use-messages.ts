import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertPublicMessage } from "@shared/routes";

export function useMessages() {
  return useQuery({
    queryKey: [api.publicMessages.list.path],
    queryFn: async () => {
      const res = await fetch(api.publicMessages.list.path);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.publicMessages.list.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Poll every 5s for live demo feel
  });
}

export function useCreateMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertPublicMessage) => {
      const validated = api.publicMessages.create.input.parse(data);
      const res = await fetch(api.publicMessages.create.path, {
        method: api.publicMessages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.publicMessages.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create message");
      }
      
      return api.publicMessages.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.publicMessages.list.path] });
    },
  });
}
