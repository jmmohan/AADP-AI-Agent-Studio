import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { CHAT_THREADS, CHAT_MESSAGES } from "../lib/mockData.js";
import { normalizeChatThread, type ApiRecord } from "../lib/normalizers.js";

export function useChatThreads() {
  return useQuery({
    queryKey: ["chat-threads"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/chat/threads");
        return (data.data as ApiRecord[]).map(normalizeChatThread);
      } catch {
        return CHAT_THREADS;
      }
    },
  });
}

export function useChatThread(id: string) {
  return useQuery({
    queryKey: ["chat-threads", id],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/chat/threads/${id}`);
        return data.data;
      } catch {
        return {
          thread: CHAT_THREADS.find((t) => t.id === id),
          messages: CHAT_MESSAGES.filter((m) => m.threadId === id),
        };
      }
    },
    enabled: !!id,
  });
}

export function useCreateThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { title?: string; agentSlug?: string }) => {
      const { data } = await api.post("/chat/threads", body);
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat-threads"] }),
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      threadId,
      content,
      agentSlug,
    }: {
      threadId: string;
      content: string;
      agentSlug?: string;
    }) => {
      const { data } = await api.post(`/chat/threads/${threadId}/messages`, {
        content,
        agentSlug,
      });
      return data.data;
    },
    onSuccess: (_, { threadId }) => {
      qc.invalidateQueries({ queryKey: ["chat-threads", threadId] });
      qc.invalidateQueries({ queryKey: ["chat-threads"] });
    },
  });
}
