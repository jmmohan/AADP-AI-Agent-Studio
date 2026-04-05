import type { StageConfig, FlowState } from "./types.js";

// Simplified graph builder that compiles flow stages into an executable pipeline.
// In production this would use @langchain/langgraph StateGraph with checkpoint
// support backed by Postgres.  For now it creates a sequential pipeline executor
// that the Orchestrator drives stage-by-stage.

export interface CompiledGraph {
  stages: StageConfig[];
  execute: (
    initialState: FlowState,
    onStageStart: (stage: StageConfig, state: FlowState) => void,
    onStageComplete: (
      stage: StageConfig,
      state: FlowState,
      result: unknown
    ) => void,
    onStageError: (
      stage: StageConfig,
      state: FlowState,
      error: Error
    ) => void
  ) => Promise<FlowState>;
}

export class GraphBuilder {
  buildGraph(stages: StageConfig[]): CompiledGraph {
    const sortedStages = [...stages].sort((a, b) => a.order - b.order);

    return {
      stages: sortedStages,

      execute: async (
        initialState,
        onStageStart,
        onStageComplete,
        onStageError
      ): Promise<FlowState> => {
        let state: FlowState = { ...initialState };

        for (const stage of sortedStages) {
          if (state.status === "failed" || state.status === "paused") break;

          try {
            onStageStart(stage, state);
            state.currentStageOrder = stage.order;

            // The actual agent execution is handled by the Orchestrator which
            // injects results into stageOutputs before this pipeline is driven.
            // Here we simply propagate the already-stored output.
            const result = state.stageOutputs[stage.order];

            onStageComplete(stage, state, result);
          } catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            onStageError(stage, state, err);

            if (!stage.continueOnFail) {
              state = {
                ...state,
                status: "failed",
                error: err.message,
              };
              break;
            }
          }
        }

        if (state.status === "running") {
          state = { ...state, status: "completed" };
        }

        return state;
      },
    };
  }
}
