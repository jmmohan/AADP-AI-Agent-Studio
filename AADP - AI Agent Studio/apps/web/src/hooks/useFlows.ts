import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { FLOWS } from "../lib/mockData.js";
import { normalizeFlow, type ApiRecord } from "../lib/normalizers.js";

export function useFlows() {
  return useQuery({
    queryKey: ["flows"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/flows");
        return (data.data as ApiRecord[]).map(normalizeFlow);
      } catch {
        return FLOWS;
      }
    },
  });
}

export function useFlow(slug: string) {
  return useQuery({
    queryKey: ["flows", slug],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/flows/${slug}`);
        return normalizeFlow(data.data);
      } catch {
        return FLOWS.find((f) => f.slug === slug) ?? null;
      }
    },
    enabled: !!slug,
  });
}

export function useCreateFlow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name: string; description: string; stages: unknown[] }) => {
      const { data } = await api.post("/flows", body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["flows"] }),
  });
}

export function useExecuteFlow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      slug,
      input,
    }: {
      slug: string;
      input?: Record<string, unknown>;
    }) => {
      const { data } = await api.post(`/flows/${slug}/execute`, { input });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["executions"] });
      qc.invalidateQueries({ queryKey: ["flows"] });
    },
  });
}

export function useCloneFlow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (slug: string) => {
      const { data } = await api.post(`/flows/${slug}/clone`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["flows"] }),
  });
}
