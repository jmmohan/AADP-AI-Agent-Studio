import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { AGENTS } from "../lib/mockData.js";
import { normalizeAgent, type ApiRecord } from "../lib/normalizers.js";

export function useAgents(filters?: { category?: string; status?: string }) {
  return useQuery({
    queryKey: ["agents", filters],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (filters?.category) params.set("category", filters.category);
        if (filters?.status) params.set("status", filters.status);
        const { data } = await api.get(`/agents?${params}`);
        return (data.data as ApiRecord[]).map(normalizeAgent);
      } catch {
        // Fallback to mock data when backend is unavailable
        let result = AGENTS;
        if (filters?.category) result = result.filter((a) => a.category === filters.category);
        if (filters?.status) result = result.filter((a) => a.status === filters.status);
        return result;
      }
    },
  });
}

export function useAgent(slug: string) {
  return useQuery({
    queryKey: ["agents", slug],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/agents/${slug}`);
        return normalizeAgent(data.data);
      } catch {
        return AGENTS.find((a) => a.slug === slug) ?? null;
      }
    },
    enabled: !!slug,
  });
}

export function useUpdateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      slug,
      ...body
    }: { slug: string; [key: string]: unknown }) => {
      const { data } = await api.put(`/agents/${slug}`, body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agents"] }),
  });
}

export function useToggleAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (slug: string) => {
      const { data } = await api.patch(`/agents/${slug}/toggle`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agents"] }),
  });
}

export function useAgentStats(slug: string) {
  return useQuery({
    queryKey: ["agents", slug, "stats"],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/agents/${slug}/stats`);
        return data.data;
      } catch {
        const agent = AGENTS.find((a) => a.slug === slug);
        return agent
          ? {
              successRate: agent.successRate,
              totalRuns: Math.floor(Math.random() * 200) + 50,
              avgDuration: Math.floor(Math.random() * 120) + 30,
              tokensUsed: Math.floor(Math.random() * 500000) + 50000,
            }
          : null;
      }
    },
    enabled: !!slug,
  });
}
