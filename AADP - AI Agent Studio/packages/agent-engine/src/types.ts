export interface FlowState {
  executionId: string;
  triggerRef: string;
  currentStageOrder: number;
  stageOutputs: Record<number, unknown>;
  status: "running" | "completed" | "failed" | "paused";
  error: string | null;
}

export interface AgentRunConfig {
  agentSlug: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  mcpServers?: Array<{ url: string; tools: string[] }>;
}

export interface AgentRunResult {
  content: string;
  toolCalls?: Array<{ name: string; args: Record<string, unknown>; result: unknown }>;
  tokensUsed: number;
  cost: number;
}

export interface PromptBuildConfig {
  agentSystemPrompt: string;
  agentSlug: string;
  stageName: string;
  promptTemplate: string;
  customRules: Array<{ scope: string; rule: string; priority: number }>;
  previousStageOutputs: Record<number, unknown>;
  triggerRef: string;
  variables?: Record<string, string>;
}

export interface StageConfig {
  id: string;
  flowStageId: string;
  agentId: string;
  agentSlug: string;
  agentName: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  order: number;
  name: string;
  promptTemplate: string;
  inputMapping: Record<string, unknown> | null;
  outputSchema: Record<string, unknown> | null;
  timeoutSeconds: number;
  retryCount: number;
  continueOnFail: boolean;
  mcpServers: Array<{ url: string; tools: string[] }>;
  customRules: Array<{ scope: string; rule: string; priority: number }>;
}
