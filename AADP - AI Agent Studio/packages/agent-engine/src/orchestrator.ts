import { GraphBuilder } from "./graph-builder.js";
import { PromptBuilder } from "./prompt-builder.js";
import { AgentRunner } from "./agent-runner.js";
import type { FlowState, StageConfig } from "./types.js";

export interface ExecutionCallbacks {
  onExecutionStart: (executionId: string) => void;
  onStepStart: (
    executionId: string,
    stepId: string,
    agentName: string,
    stageOrder: number
  ) => void;
  onStepComplete: (
    executionId: string,
    stepId: string,
    agentName: string,
    result: unknown,
    tokensUsed: number,
    cost: number
  ) => void;
  onStepFailed: (
    executionId: string,
    stepId: string,
    agentName: string,
    error: string
  ) => void;
  onExecutionComplete: (
    executionId: string,
    totalTokens: number,
    totalCost: number
  ) => void;
  onExecutionFailed: (executionId: string, error: string) => void;
}

export class Orchestrator {
  private graphBuilder: GraphBuilder;
  private promptBuilder: PromptBuilder;
  private agentRunner: AgentRunner;

  constructor(anthropicApiKey?: string) {
    this.graphBuilder = new GraphBuilder();
    this.promptBuilder = new PromptBuilder();
    this.agentRunner = new AgentRunner(anthropicApiKey);
  }

  async executeFlow(
    executionId: string,
    triggerRef: string,
    stages: StageConfig[],
    initialContext: Record<string, unknown>,
    callbacks: ExecutionCallbacks
  ): Promise<FlowState> {
    callbacks.onExecutionStart(executionId);

    let totalTokens = 0;
    let totalCost = 0;

    const graph = this.graphBuilder.buildGraph(stages);

    const initialState: FlowState = {
      executionId,
      triggerRef,
      currentStageOrder: 0,
      stageOutputs: initialContext as Record<number, unknown>,
      status: "running",
      error: null,
    };

    try {
      let state: FlowState = { ...initialState };

      for (const stage of graph.stages) {
        if (state.status !== "running") break;

        callbacks.onStepStart(
          executionId,
          stage.id,
          stage.agentName,
          stage.order
        );
        state.currentStageOrder = stage.order;

        try {
          // Build prompt
          const { system, userMessage } = this.promptBuilder.build({
            agentSystemPrompt: stage.systemPrompt,
            agentSlug: stage.agentSlug,
            stageName: stage.name,
            promptTemplate: stage.promptTemplate,
            customRules: stage.customRules,
            previousStageOutputs: state.stageOutputs,
            triggerRef,
          });

          // Run agent
          const result = await this.agentRunner.run({
            agentSlug: stage.agentSlug,
            model: stage.model,
            systemPrompt: system,
            temperature: stage.temperature,
            maxTokens: stage.maxTokens,
            messages: [{ role: "user", content: userMessage }],
            mcpServers: stage.mcpServers,
          });

          state.stageOutputs[stage.order] = result.content;
          totalTokens += result.tokensUsed;
          totalCost += result.cost;

          callbacks.onStepComplete(
            executionId,
            stage.id,
            stage.agentName,
            result.content,
            result.tokensUsed,
            result.cost
          );
        } catch (error) {
          const errMsg =
            error instanceof Error ? error.message : String(error);
          callbacks.onStepFailed(
            executionId,
            stage.id,
            stage.agentName,
            errMsg
          );

          if (!stage.continueOnFail) {
            state = { ...state, status: "failed", error: errMsg };
            callbacks.onExecutionFailed(executionId, errMsg);
            return state;
          }
        }
      }

      state = { ...state, status: "completed" };
      callbacks.onExecutionComplete(executionId, totalTokens, totalCost);
      return state;
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      callbacks.onExecutionFailed(executionId, errMsg);
      return { ...initialState, status: "failed", error: errMsg };
    }
  }
}
