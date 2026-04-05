import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import {
  DASHBOARD_STATS,
  AGENT_HEALTH,
  RUNNING_EXECUTIONS,
} from "../lib/mockData.js";
import { normalizeAgent, normalizeExecution, type ApiRecord } from "../lib/normalizers.js";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/dashboard/stats");
        return data.data;
      } catch {
        return DASHBOARD_STATS;
      }
    },
    refetchInterval: 30000,
  });
}

export function useAgentHealth() {
  return useQuery({
    queryKey: ["dashboard", "agent-health"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/dashboard/agent-health");
        return (data.data as ApiRecord[]).map(normalizeAgent);
      } catch {
        return AGENT_HEALTH;
      }
    },
    refetchInterval: 15000,
  });
}

export function useDashboardActivity() {
  return useQuery({
    queryKey: ["dashboard", "activity"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/dashboard/activity");
        return (data.data as ApiRecord[]).map(normalizeExecution);
      } catch {
        return RUNNING_EXECUTIONS;
      }
    },
    refetchInterval: 10000,
  });
}

export function useTokenUsage() {
  return useQuery({
    queryKey: ["dashboard", "token-usage"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/dashboard/token-usage");
        return data.data;
      } catch {
        // Return 7-day mock data
        return Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric" }
          ),
          tokens: Math.floor(Math.random() * 400000) + 100000,
          cost: parseFloat((Math.random() * 3 + 0.5).toFixed(2)),
        }));
      }
    },
    staleTime: 60000,
  });
}
