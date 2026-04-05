import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { EXECUTIONS } from "../lib/mockData.js";
import { normalizeExecution, type ApiRecord } from "../lib/normalizers.js";

export function useExecutions(filters?: {
  status?: string;
  flowSlug?: string;
  agentSlug?: string;
}) {
  return useQuery({
    queryKey: ["executions", filters],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (filters?.status) params.set("status", filters.status);
        if (filters?.flowSlug) params.set("flowSlug", filters.flowSlug);
        if (filters?.agentSlug) params.set("agentSlug", filters.agentSlug);
        const { data } = await api.get(`/executions?${params}`);
        return (data.data as ApiRecord[]).map(normalizeExecution);
      } catch {
        let result = EXECUTIONS;
        if (filters?.status) result = result.filter((e) => e.status === filters.status);
        if (filters?.flowSlug) result = result.filter((e) => e.flowSlug === filters.flowSlug);
        return result;
      }
    },
    refetchInterval: 5000,
  });
}

export function useExecution(id: string) {
  return useQuery({
    queryKey: ["executions", id],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/executions/${id}`);
        return normalizeExecution(data.data);
      } catch {
        return EXECUTIONS.find((e) => e.id === id) ?? null;
      }
    },
    enabled: !!id,
    refetchInterval: 3000,
  });
}

export function useCancelExecution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/executions/${id}/cancel`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["executions"] }),
  });
}

export function useRetryExecution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/executions/${id}/retry`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["executions"] }),
  });
}
