import { create } from "zustand";

interface ExecutionProgress {
  progress: number;
  currentAgent: string;
  completedSteps: number;
  totalSteps: number;
}

interface RealtimeStore {
  runningExecutions: Map<string, ExecutionProgress>;
  updateExecution: (id: string, data: Partial<ExecutionProgress>) => void;
  removeExecution: (id: string) => void;
}

export const useRealtimeStore = create<RealtimeStore>((set) => ({
  runningExecutions: new Map(),
  updateExecution: (id, data) =>
    set((state) => {
      const map = new Map(state.runningExecutions);
      const existing = map.get(id) || {
        progress: 0,
        currentAgent: "",
        completedSteps: 0,
        totalSteps: 0,
      };
      map.set(id, { ...existing, ...data });
      return { runningExecutions: map };
    }),
  removeExecution: (id) =>
    set((state) => {
      const map = new Map(state.runningExecutions);
      map.delete(id);
      return { runningExecutions: map };
    }),
}));
