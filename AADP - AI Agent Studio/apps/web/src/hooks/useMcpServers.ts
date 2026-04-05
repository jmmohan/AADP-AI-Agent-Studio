import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { MCP_SERVERS } from "../lib/mockData.js";
import { normalizeMcpServer, type ApiRecord } from "../lib/normalizers.js";

export function useMcpServers() {
  return useQuery({
    queryKey: ["mcp-servers"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/mcp-servers");
        return (data.data as ApiRecord[]).map(normalizeMcpServer);
      } catch {
        return MCP_SERVERS;
      }
    },
  });
}

export function useCreateMcpServer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      name: string;
      slug: string;
      url: string;
      category: string;
      icon: string;
      description?: string;
      authType?: string;
      authConfig?: Record<string, unknown>;
    }) => {
      const { data } = await api.post("/mcp-servers", body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mcp-servers"] }),
  });
}

export function useUpdateMcpServer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id: string;
      [key: string]: unknown;
    }) => {
      const { data } = await api.put(`/mcp-servers/${id}`, body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mcp-servers"] }),
  });
}

export function useDeleteMcpServer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/mcp-servers/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mcp-servers"] }),
  });
}

export function useTestMcpServer() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/mcp-servers/${id}/test`);
      return data.data;
    },
  });
}

export function useHealthCheckMcpServer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/mcp-servers/${id}/health`);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mcp-servers"] }),
  });
}
