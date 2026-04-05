// Transform API (Prisma) responses to the shapes the UI components expect

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ApiRecord = Record<string, any>;

const CATEGORY_MAP: Record<string, string> = {
  REQUIREMENTS: "Planning",
  ARCHITECTURE: "Design",
  DEVELOPMENT: "Development",
  TESTING: "Quality",
  QUALITY: "Quality",
  DEPLOYMENT: "Operations",
  MONITORING: "Operations",
  CUSTOM: "Development",
};

const TRIGGER_MAP: Record<string, string> = {
  MANUAL: "Manual",
  JIRA_TICKET: "Jira Ticket",
  PR_CREATED: "PR Webhook",
  SCHEDULE: "Schedule",
  PAGERDUTY_ALERT: "Alert Webhook",
  WEBHOOK: "Webhook",
};

const STATUS_MAP: Record<string, string> = {
  PENDING: "pending",
  RUNNING: "running",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
  PAUSED: "paused",
  SKIPPED: "skipped",
  WAITING_APPROVAL: "waiting",
};

export function normalizeAgent(a: ApiRecord) {
  return {
    id: a.id,
    slug: a.slug,
    name: a.name,
    description: a.description,
    category: CATEGORY_MAP[a.category] ?? a.category ?? "Development",
    status: a.status ?? (a.isActive ? "active" : "idle"),
    model: a.model,
    successRate: a.successRate ?? 0,
    lastRun: a.lastRun ?? a.updatedAt ?? a.createdAt ?? new Date().toISOString(),
    icon: a.icon,
    color: a.color,
    tools: a.tools ?? a.mcpServers?.map((ms: ApiRecord) => ms.mcpServer?.name ?? ms.name).filter(Boolean) ?? [],
    systemPrompt: a.systemPrompt,
    temperature: a.temperature,
  };
}

export function normalizeFlow(f: ApiRecord) {
  return {
    id: f.id,
    slug: f.slug,
    name: f.name,
    description: f.description,
    status: f.status ?? (f.isActive ? "active" : "inactive"),
    trigger: TRIGGER_MAP[f.trigger] ?? f.trigger ?? "Manual",
    progress: f.progress ?? 0,
    stages: f.stages?.map((s: ApiRecord) => ({
      id: s.id,
      agentSlug: s.agent?.slug ?? s.agentSlug ?? "",
      agentName: s.agent?.name ?? s.agentName ?? s.name ?? "",
      icon: s.agent?.icon ?? s.icon ?? "Bot",
      color: s.agent?.color ?? s.color ?? "#7F77DD",
      status: s.status ?? "pending",
    })) ?? [],
  };
}

export function normalizeExecution(e: ApiRecord) {
  const startedAt = e.startedAt ?? e.createdAt;
  const completedSteps = e._count?.steps ?? e.completedSteps ?? 0;
  const totalSteps = e.totalSteps ?? e._count?.steps ?? 0;
  return {
    id: e.id,
    ticketRef: e.ticketRef ?? e.triggerRef ?? "—",
    flowName: e.flowName ?? e.flow?.name ?? "—",
    flowSlug: e.flowSlug ?? e.flow?.slug ?? "",
    currentAgent: e.currentAgent ?? "—",
    status: STATUS_MAP[e.status] ?? e.status ?? "pending",
    startedAt,
    duration: e.duration ?? (startedAt ? Date.now() - new Date(startedAt).getTime() : 0),
    completedSteps,
    totalSteps,
    progress: e.progress ?? (totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0),
    tokensUsed: e.tokensUsed ?? e.totalTokensUsed ?? 0,
    cost: e.cost ?? e.totalCostUsd ?? 0,
  };
}

export function normalizeMcpServer(s: ApiRecord) {
  const healthMap: Record<string, string> = {
    HEALTHY: "connected",
    UNHEALTHY: "disconnected",
    UNKNOWN: "disconnected",
  };
  return {
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description ?? "",
    category: s.category,
    status: s.status ?? healthMap[s.healthStatus] ?? "disconnected",
    url: s.url,
    icon: s.icon ?? "Server",
    color: s.color ?? "#378ADD",
    tools: s.tools ?? [],
    authType: s.authType ?? "NONE",
    authConfig: s.authConfig ?? {},
    healthStatus: s.healthStatus ?? "UNKNOWN",
    lastHealthCheck: s.lastHealthCheck,
  };
}

export function normalizeCustomRule(r: ApiRecord) {
  return {
    id: r.id,
    scope: r.scope ?? "global",
    title: r.title ?? r.scope ?? "Rule",
    text: r.text ?? r.rule ?? "",
    enabled: r.enabled ?? r.isActive ?? true,
  };
}

export function normalizeChatThread(t: ApiRecord) {
  const lastMsg = t.messages?.[0];
  return {
    id: t.id,
    title: t.title ?? "Untitled",
    lastMessage: t.lastMessage ?? lastMsg?.content ?? "",
    timestamp: t.timestamp ?? t.updatedAt ?? t.createdAt ?? new Date().toISOString(),
    agentSlug: t.agentSlug ?? lastMsg?.agentSlug ?? "assistant",
  };
}
