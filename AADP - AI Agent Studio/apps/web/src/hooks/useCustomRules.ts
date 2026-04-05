import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { CUSTOM_RULES } from "../lib/mockData.js";
import { normalizeCustomRule, type ApiRecord } from "../lib/normalizers.js";

export function useCustomRules(scope?: string) {
  return useQuery({
    queryKey: ["custom-rules", scope],
    queryFn: async () => {
      try {
        const params = scope ? `?scope=${scope}` : "";
        const { data } = await api.get(`/custom-rules${params}`);
        return (data.data as ApiRecord[]).map(normalizeCustomRule);
      } catch {
        if (scope) return CUSTOM_RULES.filter((r) => r.scope === scope);
        return CUSTOM_RULES;
      }
    },
  });
}

export function useCreateRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      scope: string;
      title: string;
      text: string;
    }) => {
      const { data } = await api.post("/custom-rules", body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["custom-rules"] }),
  });
}

export function useUpdateRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id: string;
      [key: string]: unknown;
    }) => {
      const { data } = await api.put(`/custom-rules/${id}`, body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["custom-rules"] }),
  });
}

export function useDeleteRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/custom-rules/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["custom-rules"] }),
  });
}

export function useToggleRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/custom-rules/${id}/toggle`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["custom-rules"] }),
  });
}
