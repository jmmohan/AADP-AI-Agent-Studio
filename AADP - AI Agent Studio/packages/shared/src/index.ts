// ─── Enums ───

export const UserRole = {
  ADMIN: "ADMIN",
  TEAM_LEAD: "TEAM_LEAD",
  ENGINEER: "ENGINEER",
  VIEWER: "VIEWER",
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AgentCategory = {
  REQUIREMENTS: "REQUIREMENTS",
  ARCHITECTURE: "ARCHITECTURE",
  TESTING: "TESTING",
  DEVELOPMENT: "DEVELOPMENT",
  DEPLOYMENT: "DEPLOYMENT",
  QUALITY: "QUALITY",
  MONITORING: "MONITORING",
  CUSTOM: "CUSTOM",
} as const;
export type AgentCategory = (typeof AgentCategory)[keyof typeof AgentCategory];

export const FlowTrigger = {
  MANUAL: "MANUAL",
  JIRA_TICKET: "JIRA_TICKET",
  PR_CREATED: "PR_CREATED",
  SCHEDULE: "SCHEDULE",
  PAGERDUTY_ALERT: "PAGERDUTY_ALERT",
  WEBHOOK: "WEBHOOK",
} as const;
export type FlowTrigger = (typeof FlowTrigger)[keyof typeof FlowTrigger];

export const ExecutionStatus = {
  PENDING: "PENDING",
  RUNNING: "RUNNING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
  CANCELLED: "CANCELLED",
  PAUSED: "PAUSED",
} as const;
export type ExecutionStatus = (typeof ExecutionStatus)[keyof typeof ExecutionStatus];

export const ExecutionStepStatus = {
  PENDING: "PENDING",
  RUNNING: "RUNNING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
  SKIPPED: "SKIPPED",
  WAITING_APPROVAL: "WAITING_APPROVAL",
} as const;
export type ExecutionStepStatus = (typeof ExecutionStepStatus)[keyof typeof ExecutionStepStatus];

export const McpAuthType = {
  NONE: "NONE",
  API_KEY: "API_KEY",
  OAUTH2: "OAUTH2",
  BEARER_TOKEN: "BEARER_TOKEN",
} as const;
export type McpAuthType = (typeof McpAuthType)[keyof typeof McpAuthType];

export const McpHealthStatus = {
  HEALTHY: "HEALTHY",
  UNHEALTHY: "UNHEALTHY",
  UNKNOWN: "UNKNOWN",
} as const;
export type McpHealthStatus = (typeof McpHealthStatus)[keyof typeof McpHealthStatus];

export const ChatRole = {
  USER: "USER",
  AGENT: "AGENT",
  SYSTEM: "SYSTEM",
} as const;
export type ChatRole = (typeof ChatRole)[keyof typeof ChatRole];

export const LogLevel = {
  DEBUG: "DEBUG",
  INFO: "INFO",
  WARN: "WARN",
  ERROR: "ERROR",
} as const;
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

// ─── API Response Types ───

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

// ─── Agent Types ───

export interface AgentSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  category: AgentCategory;
  model: string;
  isBuiltIn: boolean;
  isActive: boolean;
  status: "active" | "idle";
  successRate: number;
  lastRun: string | null;
  mcpTools: string[];
}

export interface AgentDetail extends AgentSummary {
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  mcpServers: McpServerSummary[];
  customRules: CustomRuleSummary[];
}

// ─── Flow Types ───

export interface FlowSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  trigger: FlowTrigger;
  isActive: boolean;
  stageCount: number;
  status: "running" | "idle";
  progress: number;
}

export interface FlowDetail extends FlowSummary {
  triggerConfig: Record<string, unknown> | null;
  stages: FlowStageSummary[];
  teamId: string | null;
  version: number;
}

export interface FlowStageSummary {
  id: string;
  name: string;
  order: number;
  agentSlug: string;
  agentName: string;
  agentIcon: string;
  timeoutSeconds: number;
  retryCount: number;
  continueOnFail: boolean;
}

// ─── Execution Types ───

export interface ExecutionSummary {
  id: string;
  flowName: string;
  triggerRef: string | null;
  status: ExecutionStatus;
  startedAt: string | null;
  completedAt: string | null;
  duration: string | null;
  currentAgent: string | null;
  totalSteps: number;
  completedSteps: number;
}

export interface ExecutionDetail extends ExecutionSummary {
  flowId: string;
  teamName: string | null;
  triggeredBy: string | null;
  totalTokensUsed: number;
  totalCostUsd: number;
  errorMessage: string | null;
  steps: ExecutionStepDetail[];
}

export interface ExecutionStepDetail {
  id: string;
  agentName: string;
  agentSlug: string;
  agentIcon: string;
  stageName: string;
  stageOrder: number;
  status: ExecutionStepStatus;
  input: unknown;
  output: unknown;
  promptSent: string | null;
  tokensUsed: number;
  costUsd: number;
  startedAt: string | null;
  completedAt: string | null;
  duration: string | null;
  errorMessage: string | null;
}

// ─── MCP Server Types ───

export interface McpServerSummary {
  id: string;
  name: string;
  slug: string;
  category: string;
  icon: string;
  url: string;
  healthStatus: McpHealthStatus;
  lastHealthCheck: string | null;
  usedByAgents: string[];
}

// ─── Custom Rule Types ───

export interface CustomRuleSummary {
  id: string;
  scope: string;
  agentSlug: string | null;
  rule: string;
  priority: number;
  isActive: boolean;
}

// ─── Dashboard Types ───

export interface DashboardStats {
  activeAgents: number;
  totalAgents: number;
  runningFlows: number;
  runningFlowNames: string[];
  tasksToday: number;
  tasksTrend: number;
  avgSuccessRate: number;
}

export interface AgentHealth {
  slug: string;
  name: string;
  icon: string;
  status: "active" | "idle";
  successRate: number;
  lastRun: string | null;
}

// ─── Chat Types ───

export interface ChatThreadSummary {
  id: string;
  title: string | null;
  lastAgentIcon: string | null;
  lastMessage: string | null;
  updatedAt: string;
}

export interface ChatMessageData {
  id: string;
  role: ChatRole;
  agentSlug: string | null;
  agentName: string | null;
  agentIcon: string | null;
  agentColor: string | null;
  content: string;
  toolCalls: unknown;
  tokensUsed: number;
  createdAt: string;
}

// ─── Socket.IO Event Types ───

export interface ExecutionStartedEvent {
  executionId: string;
  flowName: string;
  triggerRef: string;
  startedAt: string;
}

export interface ExecutionStepEvent {
  executionId: string;
  stepId: string;
  agentName: string;
  stageOrder: number;
  status?: ExecutionStepStatus;
  duration?: number;
  tokensUsed?: number;
  errorMessage?: string;
}

export interface ExecutionCompletedEvent {
  executionId: string;
  status: ExecutionStatus;
  duration: number;
  totalTokens: number;
  totalCost: number;
}

export interface ChatTokenEvent {
  threadId: string;
  messageId: string;
  token: string;
}

// ─── Constants ───

export const AGENT_COLORS: Record<string, string> = {
  "product-owner": "#7F77DD",
  architecture: "#1D9E75",
  "test-planning": "#D85A30",
  "code-generation": "#378ADD",
  deployment: "#D4537E",
  "qa-dashboard": "#639922",
  monitoring: "#BA7517",
};
