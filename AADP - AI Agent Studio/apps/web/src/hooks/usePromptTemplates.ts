import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";

export function usePromptTemplates(agentId: string) {
  return useQuery({
    queryKey: ["prompt-templates", agentId],
    queryFn: async () => {
      const { data } = await api.get(`/prompt-templates?agentId=${agentId}`);
      return data.data as Array<{
        id: string;
        agentId: string;
        name: string;
        label: string;
        description: string | null;
        template: string;
        version: number;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      }>;
    },
    enabled: !!agentId,
  });
}

export function useCreatePromptTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      agentId: string;
      name: string;
      label: string;
      description?: string;
      template: string;
    }) => {
      const { data } = await api.post("/prompt-templates", body);
      return data.data;
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: ["prompt-templates", vars.agentId] }),
  });
}

export function useUpdatePromptTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      agentId,
      ...body
    }: {
      id: string;
      agentId: string;
      label?: string;
      description?: string;
      template?: string;
      isActive?: boolean;
    }) => {
      const { data } = await api.put(`/prompt-templates/${id}`, body);
      return data.data;
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: ["prompt-templates", vars.agentId] }),
  });
}

export function useDeletePromptTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, agentId }: { id: string; agentId: string }) => {
      await api.delete(`/prompt-templates/${id}`);
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: ["prompt-templates", vars.agentId] }),
  });
}
