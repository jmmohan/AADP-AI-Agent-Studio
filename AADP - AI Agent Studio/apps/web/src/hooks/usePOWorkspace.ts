import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

export function useEpics(mcpServerId: string, projectKey: string) {
  return useQuery({
    queryKey: ["po-epics", mcpServerId, projectKey],
    queryFn: async () => {
      const { data } = await api.get(`/po/epics?mcpServerId=${mcpServerId}&projectKey=${projectKey}`);
      return data.data as R[];
    },
    enabled: !!mcpServerId && !!projectKey,
  });
}

export function useEpicDetail(epicId: string) {
  return useQuery({
    queryKey: ["po-epics", epicId],
    queryFn: async () => {
      const { data } = await api.get(`/po/epics/${epicId}`);
      return data.data as R;
    },
    enabled: !!epicId,
  });
}

export function useEpicStories(epicId: string) {
  return useQuery({
    queryKey: ["po-stories", epicId],
    queryFn: async () => {
      const { data } = await api.get(`/po/epics/${epicId}/stories`);
      return data.data as R[];
    },
    enabled: !!epicId,
  });
}

export function useGenerateStories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ epicId, mcpServerId, agentSlug, model }: {
      epicId: string;
      mcpServerId: string;
      agentSlug?: string;
      model?: string;
    }) => {
      const { data } = await api.post(`/po/epics/${epicId}/generate`, { mcpServerId, agentSlug, model });
      return data.data as R[];
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["po-stories", vars.epicId] });
      qc.invalidateQueries({ queryKey: ["po-epics"] });
    },
  });
}

export function useUpdateStory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; [key: string]: unknown }) => {
      const { data } = await api.put(`/po/stories/${id}`, body);
      return data.data as R;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["po-stories"] }),
  });
}

export function useDeleteStory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/po/stories/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["po-stories"] }),
  });
}

export function useUpdateStoryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data } = await api.patch(`/po/stories/${id}/status`, { status });
      return data.data as R;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["po-stories"] }),
  });
}

export function usePublishStories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { storyIds: string[]; mcpServerId: string }) => {
      const { data } = await api.post("/po/stories/publish", body);
      return data.data as R;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["po-stories"] }),
  });
}

export function useTestJiraConnection() {
  return useMutation({
    mutationFn: async (mcpServerId: string) => {
      const { data } = await api.post("/po/jira/test", { mcpServerId });
      return data.data as { ok: boolean; user?: string; error?: string };
    },
  });
}
