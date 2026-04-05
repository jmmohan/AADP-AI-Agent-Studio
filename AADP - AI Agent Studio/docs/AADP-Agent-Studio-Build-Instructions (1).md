# AADP Agent Studio — Complete Build Instructions for Cursor

> **How to use this document**: Each phase below is a self-contained prompt you can feed into Cursor. Work through them sequentially. Each prompt includes context, requirements, database schemas, API contracts, and acceptance criteria. Copy the entire phase block into Cursor's chat/composer.

---

## UI Design Reference Setup

Before starting, place the prototype file in your project:

```
mkdir -p docs
cp ui-design-reference.jsx docs/ui-design-reference.jsx
```

**Tell Cursor about it once** by adding this to your `.cursorrules` or project-level instructions:

```
The file docs/ui-design-reference.jsx is a UI design reference prototype for this project.
It contains the exact visual patterns, component structure, color system, layout decisions,
data shapes, and interaction patterns to follow when building frontend pages.
Do NOT import or use this file directly — it is a design spec, not source code.
When building any React page, match the design language from this reference.
```

## Phase → Prototype Component Reference Map

| Phase | What to build | Reference component in `docs/ui-design-reference.jsx` | Key patterns to match |
|-------|--------------|-------------------------------------------------------|----------------------|
| Phase 0 | Project scaffolding | — (no UI) | — |
| Phase 1 | Database schema | — (no UI, but `AGENTS`, `FLOWS`, `MCP_SERVERS`, `EXECUTIONS`, `CUSTOM_RULES` constants show data shapes) | Use the constant arrays as seed data reference |
| Phase 2 | Backend API | — (no UI) | — |
| Phase 3 | Agent orchestration engine | — (no UI) | — |
| Phase 4 | Frontend shell & navigation | `Sidebar` component + `AADPAgentStudio` (main app) | Dark sidebar (#18181B), nav items with icons, active state styling, bottom metadata bar, collapsible layout |
| Phase 5 | Dashboard page | `DashboardView` component | `Metric` cards row (4 across), two-column grid (running executions + agent health), progress bars, status dots |
| Phase 6 | Agent Catalog & Detail | `AgentCatalogView` component | Card grid (2-col), filter/action header, clickable cards with side detail panel, status pills, MCP tool badges, agent config fields |
| Phase 7 | Flow Designer & Detail | `FlowDesignerView` component | Tab bar for flow selection, horizontal pipeline stages with connecting lines, stage status (Done/Running/Pending), progress bar, action buttons |
| Phase 8 | Agentic Chat | `AgenticChatView` component | Left-aligned agent messages with colored avatar, right-aligned user messages, agent name label, input bar with send button, auto-scroll, markdown-like formatting |
| Phase 9 | Executions & Detail | `ExecutionsView` component | Data table with grid columns (ticket, agent, status, duration, progress), `StatusPill` component, mini progress bars, action buttons per row |
| Phase 10 | MCP Manager | `MCPManagerView` component | 3-column card grid, icon + name + category per card, monospace URL display, status pills, configure/test buttons |
| Phase 10 | Custom Rules | `CustomRulesView` component | List rows with scope badge, full-width rule text, edit/delete actions, info card explaining how rules work |
| Phase 11 | Real-time Socket.IO | All views (observe how `StatusPill`, progress bars, and execution data are structured for live updates) | Status transitions, progress increments, streaming patterns |
| Phase 12 | LangGraph trigger integration | `FlowDesignerView` → trigger types in `FLOWS` constant | Trigger badges, flow status, webhook config patterns |
| Phase 13 | Testing & production | All components (test structure/naming) | — |
| Phase 14 | Seed data & DX | All constants: `AGENTS`, `FLOWS`, `MCP_SERVERS`, `EXECUTIONS`, `CUSTOM_RULES`, `CHAT_MESSAGES`, `CUSTOM_RULES` | Use as realistic seed data templates |

## Shared Components Reference

These reusable components appear across multiple views in the prototype. Build them first in Phase 4:

| Prototype Pattern | Production Component | Where it appears | Key details |
|---|---|---|---|
| `StatusPill({ status })` | `components/shared/StatusPill.tsx` | Every page | Status → color map: active/connected/completed = green, running = blue, idle = gray, disconnected/failed = red |
| `Metric({ label, value, sub, color })` | `components/shared/MetricCard.tsx` | Dashboard | Gray background card, 12px muted label, 22px bold value, optional colored value, 11px subtitle |
| Grid header rows (in ExecutionsView) | `components/shared/DataTable.tsx` | Executions, Agent logs, Flow history | Gray header row, 0.5px border rows, consistent column sizing |
| Agent card pattern (in AgentCatalogView) | `components/features/AgentCard.tsx` | Agent Catalog, Flow stage selector | Icon + name + status pill header, description, model/tool badges |
| MCP server card pattern | `components/features/McpServerCard.tsx` | MCP Manager, Agent detail MCP tab | Icon + name + category, URL monospace, status, action buttons |

## Color System Reference

Extract these from the prototype and define as Tailwind theme extensions:

```
Primary accent:     #7F77DD (purple — buttons, active states, agent studio branding)
Success/positive:   #1D9E75 / #22C55E (teal/green — active status, completed, connected)
Info/active:        #378ADD (blue — running status, progress bars, info badges)
Warning:            #BA7517 (amber — monitoring agent, warnings, pending approval)
Error/destructive:  #DC2626 (red — failed, disconnected, delete actions)
Sidebar background: #18181B (zinc-900)
Sidebar hover:      #27272A (zinc-800)
Sidebar border:     #27272A

Agent-specific colors (used for chat avatars and flow stage accents):
  Product Owner:    #7F77DD (purple)
  Architecture:     #1D9E75 (teal)
  Test Planning:    #D85A30 (coral)
  Code Generation:  #378ADD (blue)
  Deployment:       #D4537E (pink)
  QA/PM Dashboard:  #639922 (green)
  Monitoring:       #BA7517 (amber)
```

---

## PHASE 0: Project Scaffolding & Architecture

### Prompt for Cursor:

```
Create a full-stack PERN (PostgreSQL, Express, React, Node.js) monorepo project called "aadp-agent-studio" with the following structure:

/aadp-agent-studio
├── apps/
│   ├── web/                    # React frontend (Vite + TypeScript)
│   └── api/                    # Express backend (TypeScript)
├── packages/
│   ├── shared/                 # Shared types, constants, utils
│   ├── db/                     # Prisma schema + migrations
│   └── agent-engine/           # Agent orchestration core library
├── docker/
│   ├── docker-compose.yml      # PostgreSQL, Redis, API, Web
│   └── nginx/                  # Reverse proxy config
├── docs/                       # Architecture docs
├── turbo.json                  # Turborepo config
├── package.json                # Root workspace
└── .env.example

Technical requirements:
- Use Turborepo for monorepo management
- React 18+ with Vite, TypeScript, TailwindCSS v4, React Router v7
- Express with TypeScript, Zod for validation
- Prisma ORM with PostgreSQL
- Redis for job queues (BullMQ) and real-time pub/sub
- Socket.IO for real-time execution updates
- JWT auth with refresh tokens
- @langchain/langgraph for agent flow orchestration (graph-based state machine for multi-agent pipelines)
- @langchain/anthropic for Claude API integration
- BullMQ for scheduled triggers, webhook processing, and async flow execution

Set up the docker-compose.yml with:
- PostgreSQL 16 on port 5432
- Redis 7 on port 6379
- API on port 4000
- Web dev server on port 3000

Include proper .env.example with all required environment variables.
Initialize all packages with proper tsconfig extending a root tsconfig.base.json.
Set up path aliases: @aadp/shared, @aadp/db, @aadp/agent-engine.
```

---

## PHASE 1: Database Schema

### Prompt for Cursor:

```
In the packages/db directory, create the complete Prisma schema for AADP Agent Studio. This is an AI-powered SDLC platform where engineering teams configure AI agents, wire them into multi-step workflows (called "flows"), execute them against Jira tickets, and monitor results — all from a browser UI.

Here is the complete schema with all models:

// ─── AUTH & RBAC ───

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  name          String
  avatarUrl     String?
  role          UserRole  @default(ENGINEER)
  teamId        String?
  team          Team?     @relation(fields: [teamId], references: [id])
  sessions      Session[]
  auditLogs     AuditLog[]
  chatMessages  ChatMessage[]
  executionLogs ExecutionLog[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum UserRole {
  ADMIN
  TEAM_LEAD
  ENGINEER
  VIEWER
}

model Team {
  id          String   @id @default(uuid())
  name        String   @unique
  description String?
  members     User[]
  flows       Flow[]
  executions  Execution[]
  createdAt   DateTime @default(now())
}

model Session {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id])
  token        String   @unique
  refreshToken String   @unique
  expiresAt    DateTime
  createdAt    DateTime @default(now())
}

// ─── AGENT CATALOG ───

model Agent {
  id             String         @id @default(uuid())
  slug           String         @unique    // e.g., "product-owner", "code-gen"
  name           String                     // e.g., "Product Owner"
  description    String
  icon           String                     // emoji or icon key
  category       AgentCategory
  model          String         @default("claude-sonnet-4") // LLM model identifier
  systemPrompt   String         @db.Text    // base system prompt
  temperature    Float          @default(0.3)
  maxTokens      Int            @default(4096)
  isBuiltIn      Boolean        @default(false)  // true for the 7 core SDLC agents
  isActive       Boolean        @default(true)
  mcpServers     AgentMcpServer[]
  flowStages     FlowStage[]
  executionSteps ExecutionStep[]
  customRules    CustomRule[]
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
}

enum AgentCategory {
  REQUIREMENTS
  ARCHITECTURE
  TESTING
  DEVELOPMENT
  DEPLOYMENT
  QUALITY
  MONITORING
  CUSTOM
}

// ─── MCP SERVER MANAGEMENT ───

model McpServer {
  id           String           @id @default(uuid())
  name         String                      // e.g., "Jira Cloud"
  slug         String           @unique
  description  String?
  category     String                      // e.g., "Project Management"
  icon         String
  url          String                      // SSE endpoint URL
  authType     McpAuthType      @default(API_KEY)
  authConfig   Json?                       // encrypted credentials reference
  healthStatus McpHealthStatus  @default(UNKNOWN)
  lastHealthCheck DateTime?
  agents       AgentMcpServer[]
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt
}

enum McpAuthType {
  NONE
  API_KEY
  OAUTH2
  BEARER_TOKEN
}

enum McpHealthStatus {
  HEALTHY
  UNHEALTHY
  UNKNOWN
}

model AgentMcpServer {
  id          String    @id @default(uuid())
  agentId     String
  agent       Agent     @relation(fields: [agentId], references: [id], onDelete: Cascade)
  mcpServerId String
  mcpServer   McpServer @relation(fields: [mcpServerId], references: [id], onDelete: Cascade)
  toolFilter  String[]  // specific tools from this server the agent can use (empty = all)
  createdAt   DateTime  @default(now())
  @@unique([agentId, mcpServerId])
}

// ─── FLOW DESIGNER ───

model Flow {
  id          String      @id @default(uuid())
  name        String                          // e.g., "Feature Development"
  slug        String      @unique
  description String
  trigger     FlowTrigger
  triggerConfig Json?                         // trigger-specific config (webhook URL, cron, etc.)
  teamId      String?
  team        Team?       @relation(fields: [teamId], references: [id])
  stages      FlowStage[]
  executions  Execution[]
  isActive    Boolean     @default(true)
  version     Int         @default(1)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

enum FlowTrigger {
  MANUAL                // user clicks "Run" in UI
  JIRA_TICKET           // triggered by Jira webhook
  PR_CREATED            // triggered by GitHub PR webhook
  SCHEDULE              // cron-based
  PAGERDUTY_ALERT       // triggered by incident
  WEBHOOK               // generic webhook
}

model FlowStage {
  id              String          @id @default(uuid())
  flowId          String
  flow            Flow            @relation(fields: [flowId], references: [id], onDelete: Cascade)
  agentId         String
  agent           Agent           @relation(fields: [agentId], references: [id])
  name            String                     // display name override
  order           Int                        // sequence position (0-based)
  promptTemplate  String          @db.Text   // stage-specific prompt template with {{variables}}
  inputMapping    Json?                      // maps output from previous stage to this stage's input
  outputSchema    Json?                      // expected output structure (JSON Schema)
  timeoutSeconds  Int             @default(300)
  retryCount      Int             @default(1)
  continueOnFail  Boolean         @default(false)
  executionSteps  ExecutionStep[]
  createdAt       DateTime        @default(now())
  @@unique([flowId, order])
}

// ─── EXECUTION TRACKING ───

model Execution {
  id            String          @id @default(uuid())
  flowId        String
  flow          Flow            @relation(fields: [flowId], references: [id])
  teamId        String?
  team          Team?           @relation(fields: [teamId], references: [id])
  triggeredBy   String?                      // user ID or "system"
  triggerRef    String?                      // e.g., "BSS-4521" or "PR #892"
  status        ExecutionStatus @default(PENDING)
  startedAt     DateTime?
  completedAt   DateTime?
  totalTokensUsed Int           @default(0)
  totalCostUsd  Float           @default(0)
  errorMessage  String?
  metadata      Json?                        // flow-level context/variables
  steps         ExecutionStep[]
  logs          ExecutionLog[]
  createdAt     DateTime        @default(now())
}

enum ExecutionStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  CANCELLED
  PAUSED          // human-in-the-loop waiting for approval
}

model ExecutionStep {
  id              String              @id @default(uuid())
  executionId     String
  execution       Execution           @relation(fields: [executionId], references: [id], onDelete: Cascade)
  flowStageId     String
  flowStage       FlowStage           @relation(fields: [flowStageId], references: [id])
  agentId         String
  agent           Agent               @relation(fields: [agentId], references: [id])
  status          ExecutionStepStatus @default(PENDING)
  input           Json?                            // actual input sent to agent
  output          Json?                            // agent's response
  promptSent      String?             @db.Text     // actual prompt after template rendering
  tokensUsed      Int                 @default(0)
  costUsd         Float               @default(0)
  startedAt       DateTime?
  completedAt     DateTime?
  errorMessage    String?
  retryAttempt    Int                 @default(0)
  createdAt       DateTime            @default(now())
}

enum ExecutionStepStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  SKIPPED
  WAITING_APPROVAL
}

model ExecutionLog {
  id           String   @id @default(uuid())
  executionId  String
  execution    Execution @relation(fields: [executionId], references: [id], onDelete: Cascade)
  userId       String?
  user         User?    @relation(fields: [userId], references: [id])
  level        LogLevel @default(INFO)
  message      String
  metadata     Json?
  createdAt    DateTime @default(now())
}

enum LogLevel {
  DEBUG
  INFO
  WARN
  ERROR
}

// ─── CUSTOM RULES ───

model CustomRule {
  id        String    @id @default(uuid())
  scope     String                         // "all" or agent slug
  agentId   String?                        // null means applies to all agents
  agent     Agent?    @relation(fields: [agentId], references: [id])
  rule      String    @db.Text             // natural language rule
  priority  Int       @default(0)          // higher = applied first
  isActive  Boolean   @default(true)
  version   Int       @default(1)
  createdBy String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

// ─── AGENTIC CHAT ───

model ChatThread {
  id            String        @id @default(uuid())
  title         String?
  contextType   String?                     // "ticket", "pr", "execution", "general"
  contextRef    String?                     // e.g., "BSS-4521"
  messages      ChatMessage[]
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}

model ChatMessage {
  id           String     @id @default(uuid())
  threadId     String
  thread       ChatThread @relation(fields: [threadId], references: [id], onDelete: Cascade)
  role         ChatRole
  agentSlug    String?                      // which agent responded (null for user messages)
  content      String     @db.Text
  toolCalls    Json?                        // MCP tool invocations
  tokensUsed   Int        @default(0)
  userId       String?
  user         User?      @relation(fields: [userId], references: [id])
  createdAt    DateTime   @default(now())
}

enum ChatRole {
  USER
  AGENT
  SYSTEM
}

// ─── AUDIT LOG ───

model AuditLog {
  id         String   @id @default(uuid())
  userId     String?
  user       User?    @relation(fields: [userId], references: [id])
  action     String                          // e.g., "agent.update", "flow.execute", "rule.create"
  entityType String                          // e.g., "Agent", "Flow", "CustomRule"
  entityId   String
  before     Json?                           // state before change
  after      Json?                           // state after change
  ipAddress  String?
  createdAt  DateTime @default(now())
}

Generate:
1. The complete schema.prisma file with all models above
2. A seed file (packages/db/seed.ts) that creates:
   - 1 admin user, 2 team leads, 5 engineers across 3 teams
   - The 7 built-in SDLC agents (Product Owner, Architecture, Test Planning, Code Generation, Deployment, QA/PM Dashboard, Monitoring) with realistic system prompts
   - 10 MCP servers (Jira, GitHub, Jenkins, SonarQube, Confluence, Datadog, ArgoCD, TestRail, AWS Bedrock, PagerDuty)
   - Agent-MCP server associations
   - 4 pre-built flows (Feature Development, Bug Fix Pipeline, Code Review & Security, Sprint Retrospective)
   - 6 custom rules
3. Initial migration
```

---

## PHASE 2: Backend API — Core CRUD

### Prompt for Cursor:

```
In apps/api, build the Express + TypeScript backend for AADP Agent Studio. Use the Prisma schema from packages/db.

Architecture:
- src/
  ├── index.ts              # Express app entry, middleware setup
  ├── config/
  │   └── env.ts            # Zod-validated env config
  ├── middleware/
  │   ├── auth.ts           # JWT verification middleware
  │   ├── rbac.ts           # Role-based access control
  │   ├── errorHandler.ts   # Global error handler
  │   └── validate.ts       # Zod request validation middleware
  ├── routes/
  │   ├── auth.routes.ts
  │   ├── agents.routes.ts
  │   ├── flows.routes.ts
  │   ├── executions.routes.ts
  │   ├── mcpServers.routes.ts
  │   ├── customRules.routes.ts
  │   ├── chat.routes.ts
  │   └── dashboard.routes.ts
  ├── services/
  │   ├── agent.service.ts
  │   ├── flow.service.ts
  │   ├── execution.service.ts
  │   ├── mcpServer.service.ts
  │   ├── customRule.service.ts
  │   ├── chat.service.ts
  │   └── dashboard.service.ts
  ├── lib/
  │   ├── prisma.ts         # Prisma client singleton
  │   ├── redis.ts          # Redis/BullMQ connection
  │   ├── socket.ts         # Socket.IO setup
  │   └── langgraph.ts      # LangGraph flow compiler and runner
  └── types/
      └── index.ts          # Shared API types

Implement these API endpoints:

### Auth
POST   /api/auth/login          - Email/password login, returns JWT + refresh token
POST   /api/auth/refresh         - Refresh JWT
POST   /api/auth/logout          - Invalidate session
GET    /api/auth/me              - Current user profile

### Agents
GET    /api/agents               - List all agents (filterable by category, status)
GET    /api/agents/:slug         - Get agent details with MCP servers
POST   /api/agents               - Create custom agent (ADMIN, TEAM_LEAD)
PUT    /api/agents/:slug         - Update agent config (model, prompt, temp, etc.)
PATCH  /api/agents/:slug/toggle  - Activate/deactivate agent
POST   /api/agents/:slug/test    - Send a test prompt to the agent and return response
GET    /api/agents/:slug/stats   - Agent execution statistics

### Flows
GET    /api/flows                - List all flows (filterable by team, status)
GET    /api/flows/:slug          - Get flow with stages and agent details
POST   /api/flows                - Create new flow with stages
PUT    /api/flows/:slug          - Update flow (name, description, trigger, stages)
DELETE /api/flows/:slug          - Soft delete flow
POST   /api/flows/:slug/execute  - Trigger flow execution (creates Execution record)
POST   /api/flows/:slug/clone    - Clone a flow
GET    /api/flows/:slug/history  - Flow version history

### Executions
GET    /api/executions           - List executions (filterable by flow, team, status, date range)
GET    /api/executions/:id       - Get execution with all steps and logs
POST   /api/executions/:id/cancel - Cancel running execution
POST   /api/executions/:id/retry  - Retry failed execution
POST   /api/executions/:id/steps/:stepId/approve - Approve paused step (human-in-the-loop)
GET    /api/executions/:id/logs   - Get execution logs (streaming via SSE)

### MCP Servers
GET    /api/mcp-servers          - List all MCP servers
POST   /api/mcp-servers          - Register new MCP server
PUT    /api/mcp-servers/:id      - Update MCP server config
DELETE /api/mcp-servers/:id      - Remove MCP server
POST   /api/mcp-servers/:id/test - Test MCP server connection (send list_tools)
POST   /api/mcp-servers/:id/health - Run health check

### Custom Rules
GET    /api/custom-rules         - List all rules (filterable by scope)
POST   /api/custom-rules         - Create new rule
PUT    /api/custom-rules/:id     - Update rule text/scope
DELETE /api/custom-rules/:id     - Delete rule
PATCH  /api/custom-rules/:id/toggle - Activate/deactivate rule

### Chat
POST   /api/chat/threads         - Create new chat thread
GET    /api/chat/threads         - List user's chat threads
GET    /api/chat/threads/:id     - Get thread with messages
POST   /api/chat/threads/:id/messages - Send message (triggers agent routing + response)
DELETE /api/chat/threads/:id     - Delete thread

### Dashboard
GET    /api/dashboard/stats      - Aggregate metrics (active agents, running flows, tasks today, avg success rate)
GET    /api/dashboard/activity   - Recent activity feed
GET    /api/dashboard/agent-health - Agent health overview (status, success rate, last run)
GET    /api/dashboard/token-usage - Token/cost usage over time (daily/weekly/monthly)

For every route:
- Use Zod schemas for request validation
- Return consistent JSON: { success: boolean, data?: any, error?: string, meta?: { total, page, limit } }
- Apply auth middleware to all routes except /api/auth/login
- Apply RBAC: ADMIN can do everything, TEAM_LEAD can manage their team's flows/rules, ENGINEER can execute and view, VIEWER is read-only
- Log all mutations to AuditLog
- Use proper HTTP status codes
- Add pagination (page, limit, cursor) to all list endpoints
```

---

## PHASE 3: Agent Orchestration Engine

### Prompt for Cursor:

```
In packages/agent-engine, build the core agent orchestration engine for AADP Agent Studio. This is the brain that actually executes agents and flows.

Architecture:
- src/
  ├── index.ts                  # Public API exports
  ├── graph-builder.ts          # Compiles AADP Flow definitions into LangGraph StateGraphs
  ├── orchestrator.ts           # Flow execution orchestrator (wraps LangGraph graph invocation)
  ├── agent-node.ts             # LangGraph node function that executes a single agent
  ├── prompt-builder.ts         # Assembles final prompt from template + rules + context
  ├── mcp-client.ts             # MCP SSE client for tool calls
  ├── output-parser.ts          # Parses agent output, validates against schema
  ├── trigger-manager.ts        # BullMQ-based trigger handling (webhooks, cron schedules)
  ├── checkpointer.ts           # PostgreSQL checkpointer for LangGraph state persistence
  └── types.ts

### graph-builder.ts
Compiles AADP Flow definitions (from DB) into LangGraph StateGraphs at runtime:

import { StateGraph, Annotation, END } from "@langchain/langgraph";

// The shared state passed through the entire flow graph
const FlowState = Annotation.Root({
  executionId: Annotation<string>,
  triggerRef: Annotation<string>,
  currentStageOrder: Annotation<number>,
  stageOutputs: Annotation<Record<number, any>>,     // keyed by stage order
  status: Annotation<"running" | "completed" | "failed" | "paused">,
  error: Annotation<string | null>,
});

class GraphBuilder {
  // Takes an AADP Flow (with stages from DB) and compiles it into a LangGraph StateGraph
  buildGraph(flow: Flow, stages: FlowStage[]): StateGraph {
    const graph = new StateGraph(FlowState);

    // 1. Sort stages by order
    // 2. For each stage, add a node:
    //    graph.addNode(`stage_${stage.order}_${agent.slug}`, agentNodeFn(stage))
    // 3. Wire edges sequentially:
    //    graph.addEdge("__start__", firstStageNodeName)
    //    graph.addEdge(stage0NodeName, stage1NodeName)
    //    ... etc
    //    graph.addEdge(lastStageNodeName, END)
    // 4. For stages with continueOnFail=false, add conditional edges:
    //    graph.addConditionalEdges(stageNodeName, (state) => {
    //      return state.status === "failed" ? END : nextStageNodeName;
    //    })
    // 5. Return compiled graph: graph.compile({ checkpointer })
  }
}

### agent-node.ts
The node function executed at each stage in the LangGraph:

import { AgentRunner } from "./agent-runner";
import { PromptBuilder } from "./prompt-builder";

// Factory that creates a LangGraph node function for a specific flow stage
function createAgentNode(stage: FlowStage, agent: Agent) {
  return async (state: FlowState): Promise<Partial<FlowState>> => {
    // 1. Emit Socket.IO "execution:step:started"
    // 2. Create ExecutionStep record in DB
    // 3. Build prompt using PromptBuilder (template + rules + previous stage outputs from state.stageOutputs)
    // 4. Call AgentRunner with assembled prompt + MCP tools
    // 5. Parse and validate output against stage.outputSchema
    // 6. Update ExecutionStep with result
    // 7. Emit Socket.IO "execution:step:completed"
    // 8. Return updated state:
    //    { stageOutputs: { ...state.stageOutputs, [stage.order]: parsedOutput }, currentStageOrder: stage.order + 1 }
    // 9. On error: set status="failed", emit "execution:step:failed"
  };
}

### orchestrator.ts
Wraps LangGraph graph invocation with AADP lifecycle management:

class Orchestrator {
  private graphBuilder: GraphBuilder;
  private checkpointer: PostgresSaver;  // @langchain/langgraph-checkpoint-postgres

  // Execute a flow end-to-end
  async executeFlow(flowId: string, triggerRef: string, initialContext: Record<string, any>): Promise<Execution> {
    // 1. Load Flow + FlowStages + Agents from DB
    // 2. Create Execution record with status PENDING
    // 3. Build LangGraph using GraphBuilder
    // 4. Set status to RUNNING, emit "execution:started"
    // 5. Invoke the compiled graph:
    //    const result = await compiledGraph.invoke({
    //      executionId, triggerRef, currentStageOrder: 0,
    //      stageOutputs: initialContext, status: "running", error: null
    //    }, { configurable: { thread_id: executionId } });
    // 6. On completion: set Execution status to COMPLETED, emit "execution:completed"
    // 7. On error: set status to FAILED, emit "execution:failed"
    // 8. Return Execution with all steps
  }

  // Resume execution after human-in-the-loop approval
  async resumeExecution(executionId: string, stepId: string): Promise<void> {
    // 1. Load checkpoint from PostgresSaver using thread_id = executionId
    // 2. Update the paused step status
    // 3. Resume graph execution from checkpoint:
    //    await compiledGraph.invoke(null, { configurable: { thread_id: executionId } });
  }

  // Cancel a running execution (uses LangGraph's interrupt mechanism)
  async cancelExecution(executionId: string): Promise<void> {
    // 1. Set Execution status to CANCELLED
    // 2. Emit "execution:cancelled"
    // LangGraph checkpointer preserves state for potential retry
  }
}

Key LangGraph advantages over a manual loop:
- Built-in state persistence via PostgreSQL checkpointer (survives API restarts)
- Human-in-the-loop via LangGraph interrupt/resume pattern
- Conditional branching (stages can route to different next-stages based on output)
- Retry and error recovery from checkpointed state
- Future: parallel stage execution (fan-out/fan-in patterns)

### agent-runner.ts
Calls the Anthropic API (Claude) with the assembled prompt and MCP tools:

class AgentRunner {
  async run(config: AgentRunConfig): Promise<AgentRunResult> {
    // 1. Build messages array from prompt
    // 2. Attach MCP servers from agent config
    // 3. Call Anthropic API (/v1/messages) with:
    //    - model from agent config
    //    - temperature from agent config
    //    - max_tokens from agent config
    //    - system prompt from agent + injected custom rules
    //    - MCP servers array
    //    - tools array (from MCP servers)
    // 4. Handle streaming response, emit token-by-token via callback
    // 5. Track token usage
    // 6. Return structured result with content, tool_calls, tokens_used, cost
  }
}

Use the Anthropic SDK (@anthropic-ai/sdk) for API calls.
API key comes from environment variable ANTHROPIC_API_KEY.

### prompt-builder.ts
Assembles the final prompt sent to the LLM:

class PromptBuilder {
  build(config: PromptBuildConfig): { system: string, messages: Message[] } {
    // 1. Start with agent's base systemPrompt
    // 2. Inject applicable CustomRules:
    //    - All rules with scope="all"
    //    - Rules specific to this agent (scope = agent.slug)
    //    - Ordered by priority (descending)
    //    - Format: "## Organizational Rules\n- rule1\n- rule2\n..."
    // 3. Inject flow context:
    //    - Current stage name and description
    //    - Output from previous stages (from LangGraph state.stageOutputs)
    //    - Trigger reference (ticket ID, PR number, etc.)
    // 4. Render the stage's promptTemplate with {{variable}} substitution
    // 5. Return assembled system prompt and user messages
  }
}

### mcp-client.ts
MCP SSE client that connects to MCP servers and exposes tools:

class McpClient {
  async connect(serverUrl: string, authConfig: any): Promise<void>
  async listTools(): Promise<Tool[]>
  async callTool(name: string, args: Record<string, any>): Promise<ToolResult>
  async disconnect(): Promise<void>
}

### checkpointer.ts
PostgreSQL-based checkpointer for LangGraph state persistence:

import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

// Initialize checkpointer with the same PostgreSQL database
// This enables:
// - Flow execution state survives API server restarts
// - Human-in-the-loop: pause at a stage, resume later
// - Retry failed executions from the last successful checkpoint
// - Full execution replay/audit

const checkpointer = PostgresSaver.fromConnString(process.env.DATABASE_URL);
await checkpointer.setup(); // creates checkpoint tables if not exist

### trigger-manager.ts
BullMQ-based trigger handling for scheduled and webhook-triggered flows:

import { Queue, Worker } from "bullmq";

class TriggerManager {
  private scheduledQueue: Queue;  // "aadp:scheduled-flows"
  private webhookQueue: Queue;    // "aadp:webhook-flows"

  // Register a scheduled flow (cron-based)
  async registerSchedule(flow: Flow): Promise<void> {
    // Add a repeatable job to BullMQ with the cron expression from flow.triggerConfig
    await this.scheduledQueue.add(flow.slug, { flowId: flow.id }, {
      repeat: { pattern: flow.triggerConfig.cronExpression }
    });
  }

  // Remove a scheduled flow
  async removeSchedule(flowSlug: string): Promise<void> {
    // Remove repeatable job
  }

  // Process incoming webhook payloads
  async handleWebhook(flowSlug: string, payload: any): Promise<string> {
    // 1. Extract trigger reference from payload (Jira issue key, PR number, etc.)
    // 2. Add job to webhookQueue
    // 3. Return execution ID
  }

  // BullMQ workers that process queued triggers
  startWorkers(): void {
    new Worker("aadp:scheduled-flows", async (job) => {
      await orchestrator.executeFlow(job.data.flowId, `scheduled-${Date.now()}`, {});
    });

    new Worker("aadp:webhook-flows", async (job) => {
      await orchestrator.executeFlow(job.data.flowId, job.data.triggerRef, job.data.payload);
    });
  }
}

NPM packages to install:
  @langchain/langgraph
  @langchain/langgraph-checkpoint-postgres
  @langchain/anthropic
  @langchain/core
  @anthropic-ai/sdk
  bullmq

Create comprehensive unit tests for the Orchestrator, GraphBuilder, and PromptBuilder using Vitest.
```

---

## PHASE 4: Frontend — Shell, Layout & Navigation

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the Sidebar component and the AADPAgentStudio main component. Match the dark sidebar (#18181B), navigation items with icons, active state styling, bottom metadata bar, and the overall layout structure (fixed sidebar + scrollable main content).

In apps/web, build the React frontend shell for AADP Agent Studio.

Tech stack:
- React 18 + TypeScript
- Vite for bundling
- TailwindCSS v4 for styling
- React Router v7 for routing
- TanStack Query v5 for data fetching and caching
- Zustand for global state management
- Socket.IO client for real-time updates
- Lucide React for icons
- Sonner for toast notifications
- Recharts for charts

src/
├── main.tsx
├── App.tsx                     # Routes + layout
├── styles/
│   └── globals.css             # Tailwind + custom properties
├── lib/
│   ├── api.ts                  # Axios instance with auth interceptor
│   ├── socket.ts               # Socket.IO client singleton
│   └── utils.ts                # Formatters, helpers
├── stores/
│   ├── auth.store.ts           # Auth state (user, token, login/logout)
│   └── realtime.store.ts       # Real-time execution updates from Socket.IO
├── hooks/
│   ├── useAgents.ts            # TanStack Query hooks for agents API
│   ├── useFlows.ts
│   ├── useExecutions.ts
│   ├── useMcpServers.ts
│   ├── useCustomRules.ts
│   ├── useChat.ts
│   └── useDashboard.ts
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx         # Fixed left sidebar navigation
│   │   ├── Header.tsx          # Top bar with search, notifications, user menu
│   │   └── AppShell.tsx        # Layout wrapper (sidebar + header + main content)
│   ├── shared/
│   │   ├── StatusPill.tsx      # Colored status indicator
│   │   ├── MetricCard.tsx      # Dashboard stat card
│   │   ├── DataTable.tsx       # Reusable sortable/filterable table
│   │   ├── EmptyState.tsx      # Empty state illustration
│   │   ├── ConfirmDialog.tsx   # Confirmation modal
│   │   ├── LoadingSkeleton.tsx # Skeleton loader
│   │   └── PageHeader.tsx      # Page title + description + action button
│   └── features/               # (built in subsequent phases)
├── pages/
│   ├── Dashboard.tsx
│   ├── AgentCatalog.tsx
│   ├── AgentDetail.tsx
│   ├── FlowDesigner.tsx
│   ├── FlowDetail.tsx
│   ├── Executions.tsx
│   ├── ExecutionDetail.tsx
│   ├── AgenticChat.tsx
│   ├── McpManager.tsx
│   ├── CustomRules.tsx
│   ├── Settings.tsx
│   └── Login.tsx
└── types/
    └── index.ts                # Frontend types matching API responses

Design system:
- Dark sidebar (#18181B) with colored active state
- Light/dark mode support via Tailwind dark: classes
- Zinc gray palette for neutral surfaces
- Purple (#7F77DD) as primary accent
- Teal (#1D9E75) for success/positive
- Blue (#378ADD) for info/active
- Amber (#BA7517) for warnings
- Red (#DC2626) for errors/destructive
- Font: Inter or system font stack
- 8px base spacing grid
- Border radius: 8px for cards, 6px for buttons, 4px for badges
- 0.5px borders using zinc-200/zinc-800

Routes:
/                    → Dashboard
/agents              → AgentCatalog
/agents/:slug        → AgentDetail
/flows               → FlowDesigner
/flows/:slug         → FlowDetail
/executions          → Executions
/executions/:id      → ExecutionDetail
/chat                → AgenticChat
/mcp                 → McpManager
/rules               → CustomRules
/settings            → Settings
/login               → Login (no sidebar)

Build the complete AppShell, Sidebar, Header, and all shared components.
The Sidebar should show:
- AADP logo + "Agent Studio" at top
- Navigation items with icons: Dashboard, Agent Catalog, Flow Designer, Agentic Chat, Executions, MCP Manager, Custom Rules
- Active item highlighted with purple left border + slightly lighter background
- Badge with count on "Executions" showing number of running executions
- Bottom: version, team count, engineer count
- Collapsible on mobile (hamburger menu)

The Header should show:
- Global search (Cmd+K shortcut)
- Notification bell with unread count
- User avatar + name dropdown (profile, settings, logout)

Do NOT build the page content yet — just the shell with placeholder <Outlet /> content.
Make sure all TanStack Query hooks are properly typed and configured with appropriate stale times.
Socket.IO client should auto-connect on auth and listen for execution:* events.
```

---

## PHASE 5: Frontend — Dashboard Page

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the DashboardView component and the Metric component. Match the 4-metric card row layout, the two-column grid (running executions + agent health), progress bar styling, status dot colors, and the data shapes in the AGENTS and EXECUTIONS constants.

Build the Dashboard page (pages/Dashboard.tsx) for AADP Agent Studio.

This is the landing page engineers see when they open Agent Studio. It should provide an at-a-glance overview of the entire SDLC agent platform.

Layout (top to bottom):

1. METRIC CARDS ROW (4 cards, horizontal)
   - Active Agents: "6 / 7" with subtitle "Deployment agent idle"
   - Running Flows: "2" with subtitle "Feature Dev, Code Review"  
   - Tasks Today: "47" with subtitle "↑ 12% vs yesterday"
   - Avg Success Rate: "94.7%" with subtitle "Across all agents"
   Each card fetches from GET /api/dashboard/stats

2. TWO-COLUMN GRID below metrics:

   Left column — "Running executions" card:
   - Real-time list of currently running executions
   - Each row: ticket ID (bold), flow name, current agent name, progress bar with step count (e.g., "3/5")
   - Data from GET /api/executions?status=RUNNING
   - Updates in real-time via Socket.IO "execution:step:completed" events
   - Click row → navigates to /executions/:id

   Right column — "Agent health" card:
   - List of all 7 agents with: status dot (green=active, gray=idle), icon + name, success rate %, last run time
   - Data from GET /api/dashboard/agent-health
   - Click row → navigates to /agents/:slug

3. FULL-WIDTH CHART below the grid:
   - "Execution volume" — area chart showing daily execution count over last 30 days
   - Use Recharts AreaChart with gradient fill
   - Data from GET /api/dashboard/activity
   - X-axis: dates, Y-axis: execution count
   - Tooltip showing date + count + success/fail breakdown

4. RECENT ACTIVITY FEED (below chart):
   - Timeline of recent events: "BSS-4521 completed Feature Development flow (52 min)", "Code Review flow triggered for PR #892", etc.
   - Data from GET /api/dashboard/activity
   - Each item: icon, description, relative timestamp
   - Max 10 items, "View all" link to /executions

All data should be fetched with TanStack Query with appropriate refetch intervals (30s for stats, real-time for executions).
Add loading skeletons for each section.
```

---

## PHASE 6: Frontend — Agent Catalog & Detail Pages

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the AgentCatalogView component. Match the card grid layout (2-col), the clickable card → side detail panel pattern, StatusPill usage, MCP tool badges, model badges, and the agent data shape from the AGENTS constant. The detail panel slides in from the right when an agent is selected.

Build the Agent Catalog (pages/AgentCatalog.tsx) and Agent Detail (pages/AgentDetail.tsx) pages.

### Agent Catalog Page
This replaces the need for engineers to write instructions.md or AGENTS.md files.

Layout:
- PageHeader: "Agent catalog" with description "Configure and manage SDLC agents" + "Create custom agent" button
- Filter bar: category dropdown (All, Requirements, Architecture, Testing, etc.), status toggle (All/Active/Idle), search input
- Grid of agent cards (2 columns on desktop, 1 on mobile):

Each agent card shows:
- Icon (large) + Name (bold) + Status pill (Active/Idle)
- Description (2 lines, truncated)
- Model badge (e.g., "Claude Sonnet 4")
- MCP tool badges (e.g., "Jira MCP", "GitHub MCP")  
- Success rate indicator (small progress bar or percentage)
- Last run time
- Click → navigates to /agents/:slug

Data from GET /api/agents

### Agent Detail Page (/agents/:slug)
Full configuration panel for a single agent. This is where engineers configure an agent WITHOUT touching any config files.

Layout (tabs):

**Tab 1: Overview**
- Agent icon, name, description (editable inline)
- Status toggle (active/inactive)
- Key metrics: total executions, success rate, avg execution time, tokens consumed today
- Recent executions list (last 10)

**Tab 2: Configuration**
- Model selector dropdown (claude-opus-4, claude-sonnet-4, claude-haiku-4.5)
- Temperature slider (0.0 to 1.0, step 0.1)
- Max tokens input (256 to 16384)
- System prompt editor (full-width textarea with syntax highlighting or at minimum a monospace font, line numbers)
  - Show char/token count
  - "Reset to default" button for built-in agents
- Save button that calls PUT /api/agents/:slug

**Tab 3: MCP tools**
- List of currently attached MCP servers with toggle to enable/disable each
- "Add MCP server" dropdown showing all available servers not yet attached
- For each attached server: name, status, tool count, "Configure tool filter" button
- Tool filter: checkboxes for individual tools from that server (fetched via POST /api/mcp-servers/:id/test which returns tool list)

**Tab 4: Rules**
- List of custom rules that apply to this agent (scope = "all" or scope = this agent's slug)
- Inline "Add rule" form
- Rules inherited from "All Agents" scope shown with an "inherited" badge
- Edit/delete individual rules

**Tab 5: Logs**
- Filterable log viewer showing recent execution steps for this agent
- Columns: timestamp, execution ID, flow name, status, duration, tokens used
- Click row → expands to show full prompt sent and agent response
- Pagination

"Test agent" button (visible on all tabs):
- Opens a slide-over panel with a chat-like interface
- User types a test prompt
- Calls POST /api/agents/:slug/test
- Shows agent response with token count and latency

"Create custom agent" flow (from catalog page):
- Modal/slide-over with form:
  - Name, slug (auto-generated from name), description
  - Category dropdown
  - Model selector
  - System prompt textarea
  - Temperature and max tokens
  - MCP server multi-select
- Calls POST /api/agents
```

---

## PHASE 7: Frontend — Flow Designer & Detail Pages

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the FlowDesignerView component. Match the tab bar for flow selection, the horizontal pipeline visualization with connecting lines between stage cards, stage status rendering (green=Done, blue+pulsing=Running, gray=Pending), the progress bar, and the FLOWS constant for data shapes including trigger types.

Build the Flow Designer (pages/FlowDesigner.tsx) and Flow Detail (pages/FlowDetail.tsx) pages.

### Flow Designer Page
This is the visual alternative to wiring agents together via CLI or config files.

Layout:
- PageHeader: "Flow designer" with "New flow" button (opens creation modal)
- Tab bar showing all flows: "Feature Development", "Bug Fix Pipeline", "Code Review & Security", "Sprint Retrospective"
- Active tab shows the selected flow's details inline

Each flow tab content:
- Flow header: name, description, status pill (Running/Idle), trigger type badge
- If running: progress bar with percentage
- Visual pipeline: horizontal stage cards connected by lines/arrows
  - Each stage card shows: agent icon, agent name, status (Done ✓ / Running ▶ / Pending ○)
  - Running stage has a pulsing blue border
  - Completed stages have green background
  - Lines between stages are green (completed) or gray (pending)
- Action buttons: "Run flow" (green) / "Stop flow" (red if running), "Edit pipeline", "Clone"

"New flow" creation modal:
- Name, slug, description
- Trigger type dropdown (Manual, Jira Ticket, PR Created, Schedule, PagerDuty Alert, Webhook)
- Trigger config based on type:
  - MANUAL: no extra config
  - JIRA_TICKET: Jira project key filter, issue type filter
  - PR_CREATED: GitHub repo filter, branch pattern
  - SCHEDULE: cron expression builder (visual, not raw cron)
  - PAGERDUTY_ALERT: severity filter
  - WEBHOOK: auto-generated webhook URL
- Stage builder:
  - "Add stage" button at each position (start, between stages, end)
  - Each stage: agent selector dropdown, stage name (defaults to agent name), prompt template textarea
  - Drag handles to reorder stages
  - Delete stage button
  - Advanced settings per stage: timeout, retry count, continue on fail toggle, input mapping (JSON editor), output schema (JSON editor)
- Preview of the pipeline as horizontal cards
- "Create flow" button → POST /api/flows

### Flow Detail Page (/flows/:slug)
Deeper view of a specific flow with execution history.

Tabs:

**Tab 1: Pipeline** (same visual as on FlowDesigner but larger, more detailed)
- Stage cards are clickable → expand to show:
  - Agent details (model, MCP tools)
  - Prompt template (editable)
  - Input mapping config
  - Output schema
  - Timeout and retry settings
- "Edit" mode toggle that makes everything editable
- Save changes → PUT /api/flows/:slug

**Tab 2: Executions**
- Table of all executions of this flow
- Columns: trigger ref (ticket/PR), status, started, duration, steps completed, triggered by
- Click row → /executions/:id
- Filter by status, date range

**Tab 3: Settings**
- Flow name, description (editable)
- Trigger configuration (editable)
- Team assignment dropdown
- Active/inactive toggle
- Version number + "View history" link
- Danger zone: Delete flow (with confirmation)
```

---

## PHASE 8: Frontend — Agentic Chat

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the AgenticChatView component. Match the message layout: user messages right-aligned with dark (#18181B) background, agent messages left-aligned with colored avatar circles (using each agent's unique color from the AGENTS constant), agent name label above message, input bar at bottom with send button, auto-scroll behavior. Also reference the CHAT_MESSAGES constant for realistic multi-agent conversation data shapes.

Build the Agentic Chat page (pages/AgenticChat.tsx).

This is a context-aware chat interface where engineers interact with SDLC agents using natural language — instead of opening VS Code and writing prompts.

Layout:
- Left panel (280px, collapsible): Thread list
  - "New chat" button at top
  - List of recent chat threads: title (auto-generated from first message), timestamp, agent icon who last responded
  - Active thread highlighted
  - Delete thread (swipe or right-click)
  
- Right panel (flex): Active chat

Active chat area:
- Thread header: title (editable), context badge if thread is linked to a ticket/PR
- Message list (scrollable, auto-scroll to bottom):
  - User messages: right-aligned, dark background, white text
  - Agent messages: left-aligned, light background, dark text
    - Agent avatar (colored circle with agent icon) + agent name label above message
    - Message content with markdown rendering (code blocks, lists, bold, etc.)
    - If agent used MCP tools: collapsible "Tool calls" section showing tool name + args + result
    - Token count badge at bottom of agent message
  - System messages: centered, muted text (e.g., "Routed to Code Generation agent")

Input area (bottom):
- Textarea (auto-growing, max 200px height)
- Context selector: dropdown to link this chat to a ticket/PR/execution (optional)
- Send button (or Cmd+Enter)
- "Routing to: [Agent Name]" indicator that shows which agent will handle the message (determined by backend)

Backend behavior (POST /api/chat/threads/:id/messages):
- Receives user message
- Analyzes intent to determine which SDLC agent should respond:
  - Requirements/stories/acceptance criteria → Product Owner agent
  - Architecture/design/patterns/ADR → Architecture agent
  - Tests/coverage/test cases → Test Planning agent
  - Code/implementation/bugs/refactor → Code Generation agent
  - Deploy/CI/CD/pipeline/release → Deployment agent
  - Metrics/velocity/sprint/reports → QA/PM Dashboard agent
  - Alerts/incidents/monitoring/health → Monitoring agent
  - Ambiguous → use a lightweight classifier prompt to route
- Calls the selected agent with full thread context
- Returns response with agentSlug, content, toolCalls, tokensUsed

The chat should support:
- Streaming responses (SSE from the API, tokens appear one by one)
- Referencing execution context: "What's the status of BSS-4521?" should fetch execution data
- Multi-turn conversations where the agent remembers previous messages in the thread
- Switching agents mid-conversation based on topic change

Empty state (no thread selected): "Start a conversation with your SDLC agents. Ask about tickets, code, deployments, or anything in your development workflow."
```

---

## PHASE 9: Frontend — Executions & Execution Detail

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the ExecutionsView component. Match the data table layout with grid columns (ticket/flow, current agent, status, started, duration, progress, actions), the StatusPill component for status rendering, mini progress bars with step counts, and the EXECUTIONS constant for data shapes. Note the action buttons pattern: "Logs" for all, "Stop" for running, conditional rendering.

Build the Executions list (pages/Executions.tsx) and Execution Detail (pages/ExecutionDetail.tsx) pages.

### Executions Page
Overview of all flow executions across teams.

- PageHeader: "Executions" with description "Track all agent flow executions"
- Filter bar: status multi-select (Running, Completed, Failed, Cancelled, Paused), flow dropdown, team dropdown, date range picker
- Data table with columns:
  - Ticket/Trigger ref (bold, clickable → detail)
  - Flow name
  - Current agent (for running) or "—" (for completed)
  - Status pill
  - Started (relative time)
  - Duration
  - Progress (mini progress bar with step count)
  - Actions: "Logs" button, "Stop" button (for running), "Retry" button (for failed)
- Sortable by any column
- Pagination
- Real-time updates: running executions update progress via Socket.IO
- Data from GET /api/executions

### Execution Detail Page (/executions/:id)
Deep dive into a single execution.

Layout:

**Header section:**
- Trigger ref (e.g., "BSS-4521") as title
- Flow name, team name, triggered by (user name)
- Status pill (large)
- Duration
- Total tokens used + estimated cost
- Action buttons: Cancel (if running), Retry (if failed)

**Pipeline visualization (full width):**
- Same horizontal stage cards as Flow Designer but with actual execution data
- Each stage card shows:
  - Agent icon + name
  - Status: ✓ Done (green), ▶ Running (blue, pulsing), ✕ Failed (red), ○ Pending (gray), ⏸ Waiting Approval (amber)
  - Duration for completed stages
  - Token count for completed stages
- Connecting lines colored by status
- For WAITING_APPROVAL status: "Approve" and "Reject" buttons on the stage card → calls POST /api/executions/:id/steps/:stepId/approve

**Stage detail panel (below pipeline, click a stage to expand):**
- Input sent to this stage (formatted JSON)
- Prompt that was assembled (full text, scrollable, with syntax highlighting)
- Agent response (markdown rendered)
- MCP tool calls made (if any): tool name, arguments, result (collapsible)
- Tokens used, cost, duration
- Error message if failed (with stack trace in collapsible section)

**Execution log (below stage detail):**
- Real-time scrolling log viewer (like a terminal)
- Each line: timestamp, level (color coded: blue=INFO, yellow=WARN, red=ERROR, gray=DEBUG), message
- Auto-scrolls when new logs arrive via Socket.IO
- Filter by log level
- "Download logs" button (exports as .txt)
- Data from GET /api/executions/:id/logs (SSE endpoint for streaming)
```

---

## PHASE 10: Frontend — MCP Manager & Custom Rules

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — specifically the MCPManagerView component and CustomRulesView component.

For MCP Manager: match the 3-column card grid, each card with icon + name + category + status pill + monospace URL + action buttons. Reference the MCP_SERVERS constant for data shapes including auth types and categories.

For Custom Rules: match the list layout with scope badges (colored pills), full-width rule text, edit/delete buttons per row, and the info card at the bottom explaining how rules work. Reference the CUSTOM_RULES constant for data shapes.

Build the MCP Manager (pages/McpManager.tsx) and Custom Rules (pages/CustomRules.tsx) pages.

### MCP Manager Page
Visual interface for managing MCP server connections — engineers never need to edit JSON config files.

- PageHeader: "MCP manager" with description "Manage Model Context Protocol server connections" + "Add MCP server" button
- Grid of MCP server cards (3 columns, 2 on tablet, 1 on mobile):

Each card:
- Icon + name (bold) + category subtitle
- Status pill (Connected / Disconnected)
- URL in monospace (truncated with tooltip for full URL)
- Health indicator: green dot (healthy), red dot (unhealthy), gray dot (unknown)
- Last health check timestamp
- "Used by:" — list of agent names that use this server (as small badges)
- Two buttons: "Configure" and "Test connection"

"Add MCP server" modal:
- Name input
- Category dropdown (Project Management, Source Control, CI/CD, Code Quality, Documentation, Monitoring, Deployment, Testing, AI/ML, Incident Mgmt, Custom)
- Icon picker (emoji selector or text input)
- URL input (SSE endpoint)
- Auth type dropdown: None, API Key, OAuth2, Bearer Token
  - API Key: key input field (masked)
  - OAuth2: client ID, client secret, token URL, scopes
  - Bearer Token: token input (masked)
- "Test connection" button that calls POST /api/mcp-servers/:id/test
  - Shows result: ✓ Connected (X tools available) or ✕ Failed (error message)
- "Save" button → POST /api/mcp-servers

"Configure" slide-over (for existing server):
- All fields from "Add" modal, pre-filled
- Auth credentials (masked, with "reveal" toggle)
- Available tools list (fetched from server): tool name, description, parameters
- "Save" → PUT /api/mcp-servers/:id
- "Delete" → DELETE /api/mcp-servers/:id (with confirmation: "This will disconnect X agents")

### Custom Rules Page
Replaces AGENTS.md / instructions.md files with a managed, auditable UI.

- PageHeader: "Custom rules" with description "Define organizational guardrails and coding standards" + "Add rule" button
- List view (not grid — rules are text-heavy):

Each rule row:
- Scope badge: colored pill showing "All agents" or specific agent name (e.g., "Code Generation")
- Rule text (full width, multi-line if needed)
- Priority indicator (number)
- Active/inactive toggle switch
- Edit button → inline edit mode
- Delete button → confirmation dialog
- "Created by [name] on [date]" footer text

"Add rule" modal:
- Scope selector: radio buttons for "All agents" or "Specific agent" (then agent dropdown)
- Rule text: large textarea
  - Helper text: "Write in natural language. This rule will be injected into the agent's system prompt at execution time."
  - Example rules shown below in muted text
- Priority number input (default 0)
- Active toggle (default on)
- "Save" → POST /api/custom-rules

Info card at bottom of page:
- "How rules work" with explanation: Rules are injected into agent system prompts at execution time. "All agents" rules apply globally. Scoped rules apply only to the named agent. Rules are version-controlled and auditable — every change is logged with the author and timestamp.
```

---

## PHASE 11: Real-Time & Socket.IO Integration

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — observe how ALL views are structured for live updates: StatusPill accepts a status prop that maps to colors (transitions like running→completed), progress bars use percentage widths (transition smoothly), and the DashboardView's running executions section and agent health section both render data that should update in real-time. The ExecutionsView's progress column (completedSteps/steps) and the FlowDesignerView's stage status cards (Done/Running/Pending) are the key real-time update targets.

Add real-time functionality across the entire AADP Agent Studio using Socket.IO.

### Backend (apps/api/src/lib/socket.ts)
Set up Socket.IO server attached to the Express server:

Events emitted by the server:
- "execution:started" → { executionId, flowName, triggerRef, startedAt }
- "execution:step:started" → { executionId, stepId, agentName, stageOrder }
- "execution:step:completed" → { executionId, stepId, agentName, status, duration, tokensUsed }
- "execution:step:failed" → { executionId, stepId, agentName, errorMessage }
- "execution:completed" → { executionId, status, duration, totalTokens, totalCost }
- "execution:failed" → { executionId, errorMessage }
- "execution:paused" → { executionId, stepId, agentName, reason: "Waiting for approval" }
- "agent:health:changed" → { agentSlug, status, successRate }
- "mcp:health:changed" → { mcpServerId, healthStatus }
- "chat:response:token" → { threadId, messageId, token } (for streaming chat responses)
- "chat:response:complete" → { threadId, messageId, agentSlug, tokensUsed }

Namespace: /studio (so clients connect to ws://localhost:4000/studio)
Authentication: validate JWT from handshake auth header
Rooms: join users to their team room + a global room for admin events

### Frontend (apps/web/src/lib/socket.ts)
Socket.IO client that:
- Connects on login with JWT in auth header
- Auto-reconnects on disconnect
- Exposes typed event listeners

### Frontend (apps/web/src/stores/realtime.store.ts)
Zustand store that:
- Listens to all Socket.IO events
- Maintains real-time state:
  - runningExecutions: Map<string, ExecutionRealtimeState>
  - agentHealthUpdates: Map<string, AgentHealth>
  - streamingChatMessages: Map<string, string> (accumulating tokens)
- Provides selectors for components to subscribe to specific execution/agent updates

### Integration points across pages:

Dashboard:
- Running executions card updates live as steps complete
- Agent health card reflects real-time status changes
- "Tasks today" counter increments on new executions

Executions page:
- Running executions update progress in real-time
- New executions appear at top of list
- Status pills transition live (Running → Completed/Failed)

Execution Detail page:
- Pipeline visualization stages transition live
- Log viewer auto-scrolls with new log entries
- Token count and cost update incrementally

Agentic Chat:
- Agent responses stream token by token
- "Agent is typing..." indicator during response generation

Flow Designer:
- Active flow progress bar updates live
- Stage status indicators update

MCP Manager:
- Health status dots update after health checks

Add a small toast notification (using Sonner) for significant events:
- "Flow 'Feature Development' completed for BSS-4521" (success)
- "Flow 'Bug Fix Pipeline' failed at Code Generation stage" (error)
- "Human approval required for BSS-4522 at Deployment stage" (warning)
```

---

## PHASE 12: LangGraph Trigger Integration (Webhooks, Schedules, Events)

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — reference the FLOWS constant for trigger types and triggerConfig patterns. Each flow has a trigger field ("Jira ticket assigned", "PagerDuty alert", "PR created", "Sprint end (scheduled)") that maps to BullMQ job configurations. Also reference the FlowDesignerView component's trigger type badge rendering.

Build the trigger integration layer that allows AADP flows to be triggered by external events (Jira webhooks, GitHub PR events, PagerDuty alerts, cron schedules) — all handled natively via Express webhook endpoints and BullMQ. No external orchestration tools needed — LangGraph handles all flow execution (built in Phase 3).

### How it works:
- Webhook triggers: Express endpoints receive external webhooks, validate signatures, and enqueue flow executions via BullMQ
- Scheduled triggers: BullMQ repeatable jobs fire on cron schedules
- Flow execution: LangGraph StateGraph (from Phase 3) handles all multi-agent orchestration
- State persistence: LangGraph PostgreSQL checkpointer maintains execution state across restarts
- Job monitoring: bull-board UI for admin queue visibility

### packages/agent-engine/src/trigger-manager.ts
(Already scaffolded in Phase 3 — now implement fully)

import { Queue, Worker } from "bullmq";
import { Orchestrator } from "./orchestrator";

class TriggerManager {
  private flowQueue: Queue;         // "aadp:flow-executions"

  // ─── Scheduled Triggers ───

  async registerSchedule(flow: Flow): Promise<void> {
    // Add repeatable BullMQ job with cron pattern from flow.triggerConfig.cronExpression
    // Job ID: `schedule:${flow.slug}` (ensures uniqueness)
  }

  async updateSchedule(flow: Flow): Promise<void> {
    // Remove old repeatable job + register new one
  }

  async removeSchedule(flowSlug: string): Promise<void> {
    // Find and remove repeatable job by key
  }

  async listSchedules(): Promise<{ flowSlug: string; pattern: string; next: Date }[]> {
    // List all active repeatable jobs
  }

  // ─── Webhook Triggers ───

  async enqueueWebhookExecution(flowId: string, triggerRef: string, payload: any): Promise<string> {
    // Add job to BullMQ queue with: { flowId, triggerRef, payload, triggerType: "WEBHOOK" }
    // Config: attempts=1, removeOnComplete=100, removeOnFail=50
    // Return job ID
  }

  // ─── Worker ───

  startWorker(): void {
    // BullMQ worker processing "aadp:flow-executions" queue
    // Calls orchestrator.executeFlow(flowId, triggerRef, payload)
    // Concurrency: 5 (max 5 flows executing in parallel)
    // Rate limit: 10 per minute
  }
}

### apps/api/src/routes/webhooks.routes.ts
Express webhook receiver endpoints (no auth, but signature validation per platform):

POST /api/webhooks/jira/:flowSlug
- Validate: X-Atlassian-Webhook-Identifier header
- Extract: issue key from payload.issue.key
- Filter: by flow.triggerConfig.projectKey and flow.triggerConfig.issueTypes
- Enqueue via triggerManager.enqueueWebhookExecution()

POST /api/webhooks/github/:flowSlug
- Validate: X-Hub-Signature-256 using GITHUB_WEBHOOK_SECRET
- Extract: PR number from payload.pull_request.number, repo from payload.repository.full_name
- Filter: by flow.triggerConfig.repoFilter and flow.triggerConfig.branchPattern
- Enqueue via triggerManager.enqueueWebhookExecution()

POST /api/webhooks/pagerduty/:flowSlug
- Validate: PagerDuty webhook signature
- Extract: incident ID, severity
- Filter: by flow.triggerConfig.severityFilter
- Enqueue via triggerManager.enqueueWebhookExecution()

POST /api/webhooks/generic/:flowSlug
- Validate: X-AADP-Webhook-Secret header
- Pass entire payload as context
- Enqueue via triggerManager.enqueueWebhookExecution()

All return 200 with { executionJobId }

### Flow creation/update hooks (in flow.service.ts)
When a flow is created/updated with a non-MANUAL trigger:
1. Generate webhook URL: `${API_BASE_URL}/api/webhooks/${triggerType}/${flow.slug}`
2. For SCHEDULE triggers: call triggerManager.registerSchedule(flow)
3. Store webhookUrl in flow.triggerConfig JSON
4. Display webhook URL in Flow Detail UI for users to configure in Jira/GitHub/PagerDuty

When a flow is deactivated/deleted:
1. For SCHEDULE: call triggerManager.removeSchedule(flow.slug)
2. Webhook URLs return 404 for deactivated flows

### BullMQ Dashboard (admin only)
Mount bull-board at /api/admin/queues (ADMIN role only):
- Shows: pending jobs, active jobs, completed, failed, delayed, repeatable schedules
- Useful for debugging trigger issues

NPM packages: bullmq, @bull-board/api, @bull-board/express, @bull-board/api/bullMQAdapter
```

---

## PHASE 13: Testing, Error Handling & Production Readiness

### Prompt for Cursor:

```
Add comprehensive testing, error handling, and production readiness to AADP Agent Studio.

### Testing

1. Backend unit tests (Vitest):
   - All service functions (agent, flow, execution, chat, etc.)
   - PromptBuilder: test rule injection, template rendering, context assembly
   - Orchestrator: test stage sequencing, error handling, retry logic, cancel flow
   - GraphBuilder: test graph compilation for each trigger type, conditional edges
   - TriggerManager: test schedule registration, webhook enqueuing, worker processing
   - Mock Prisma client and external APIs

2. Backend integration tests (Vitest + Supertest):
   - All API endpoints with auth
   - RBAC enforcement (test each role)
   - Pagination, filtering, sorting
   - Webhook receiver
   - Use test database (Docker PostgreSQL)

3. Frontend component tests (Vitest + React Testing Library):
   - All shared components (StatusPill, MetricCard, DataTable, etc.)
   - Page-level tests for key interactions:
     - Agent Catalog: filter, search, create, navigate to detail
     - Flow Designer: create flow, add stages, reorder, execute
     - Chat: send message, receive streaming response
     - Executions: filter, sort, real-time updates

4. E2E tests (Playwright):
   - Full login → dashboard → create agent → create flow → execute flow → view results journey
   - Chat: send message and verify agent response appears
   - MCP: add server, test connection, attach to agent

### Error handling
- Backend: global error handler middleware that catches all errors, logs with context, returns consistent error response
- Frontend: React Error Boundary wrapper for each page
- TanStack Query: onError callbacks showing Sonner toasts
- Socket.IO: reconnection logic with exponential backoff, visual indicator when disconnected
- API calls: retry with exponential backoff for 5xx errors
- Agent execution: structured error types (LLM_ERROR, MCP_ERROR, TIMEOUT, VALIDATION_ERROR)
- Flow execution: per-stage error isolation (failed stage doesn't crash the Orchestrator process)

### Production readiness
- Dockerfile for API (multi-stage build, Node.js 20 alpine)
- Dockerfile for Web (multi-stage: build with Vite, serve with nginx)
- Health check endpoints: GET /api/health (basic), GET /api/health/ready (checks DB + Redis + BullMQ connectivity)
- Structured JSON logging (pino)
- Request ID middleware (X-Request-Id header)
- Rate limiting on API (express-rate-limit)
- CORS configuration
- Helmet for security headers
- Input sanitization (DOMPurify for any user-generated HTML in chat)
- Database connection pooling (Prisma connection limit)
- Redis connection error handling
- Graceful shutdown (SIGTERM handler: drain connections, finish running executions, close DB)
- Environment-specific configs (development, staging, production)
```

---

## PHASE 14: Seed Data & Developer Experience

### Prompt for Cursor:

```
DESIGN REFERENCE: See docs/ui-design-reference.jsx — use ALL constant arrays as seed data templates: AGENTS (7 built-in agents with icons, colors, models, MCP tools, status, success rates), FLOWS (4 pre-built flows with stages, triggers, progress), MCP_SERVERS (10 servers with categories, URLs, status), EXECUTIONS (5 sample executions with varied statuses), CHAT_MESSAGES (multi-turn conversation with agent routing), CUSTOM_RULES (6 rules with varied scopes). These represent the exact data shapes your seed script should produce.

Finalize the developer experience for AADP Agent Studio.

### Seed data (packages/db/seed.ts)
Create comprehensive, realistic seed data:

7 built-in agents with production-quality system prompts. Here are the prompts for each:

1. PRODUCT OWNER AGENT:
System prompt: "You are a Product Owner agent in a telecom BSS/OSS domain. Your responsibilities: interpret business requirements, generate well-structured user stories in Given/When/Then format, define acceptance criteria, prioritize backlog items, and ensure traceability between requirements and implementation. Always follow telecom domain conventions. Output structured JSON with fields: userStories[], acceptanceCriteria[], priority, dependencies[]."

2. ARCHITECTURE AGENT:
System prompt: "You are a Software Architecture agent for enterprise telecom systems. Your responsibilities: evaluate design patterns, generate Architecture Decision Records (ADRs), create component diagrams descriptions, assess scalability and security implications, and enforce the organization's architecture principles. Prefer microservice decomposition with max 3 synchronous hops per request. Output structured JSON with fields: adr{}, componentDesign{}, securityAssessment{}, scalabilityNotes[]."

3. TEST PLANNING AGENT:
System prompt: "You are a Test Planning agent. Generate comprehensive test strategies and test cases from acceptance criteria. Cover unit, integration, and E2E testing. Minimum 85% code coverage target. All BSS domain flows require E2E tests. Output structured JSON with fields: testStrategy{}, testCases[], coverageTargets{}, syntheticDataRequirements[]."

4. CODE GENERATION AGENT:
System prompt: "You are a Code Generation agent for a PERN stack (PostgreSQL, Express, React, Node.js) application. Generate production-quality TypeScript code following the organization's conventions. All APIs must follow OpenAPI 3.1 spec. Include proper error handling, input validation with Zod, and comprehensive JSDoc comments. Output code files with clear file paths."

5. DEPLOYMENT AGENT:
System prompt: "You are a Deployment agent managing CI/CD pipelines for telecom applications. Generate Jenkinsfile pipelines, Kubernetes manifests, ArgoCD application configs, and infrastructure-as-code. All deployments must pass SonarQube quality gate with zero critical vulnerabilities. Support blue-green and canary deployment strategies. Output structured YAML/JSON configs."

6. QA/PM DASHBOARD AGENT:
System prompt: "You are a QA and Project Management agent. Aggregate quality metrics, generate sprint reports, track velocity, and provide actionable insights. Analyze test results, code coverage trends, defect density, and deployment frequency. Output structured JSON with fields: sprintReport{}, qualityMetrics{}, velocityTrend[], recommendations[]."

7. MONITORING AGENT:
System prompt: "You are a Production Monitoring agent for telecom systems. Analyze alerts, correlate incidents, perform root cause analysis, and suggest remediation steps. Auto-create PagerDuty incidents for P1/P2 alerts. Attempt auto-remediation for known patterns (service restart, cache clear, connection pool reset). Output structured JSON with fields: incidentAnalysis{}, rootCause{}, remediationSteps[], autoRemediationAttempted: boolean."

Seed also:
- 10 MCP servers with realistic URLs and categories
- 4 flows with stages and prompt templates
- 6 custom rules
- Sample execution data (3 completed, 2 running, 1 failed) with realistic step data
- 3 chat threads with multi-turn conversations
- Audit log entries

### README.md
Create a comprehensive README with:
- Project overview and screenshots placeholder
- Architecture diagram (text-based)
- Prerequisites (Node.js 20+, Docker, Anthropic API key)
- Quick start: `docker-compose up -d && npm run db:migrate && npm run db:seed && npm run dev`
- Environment variables reference
- API documentation link
- Contributing guidelines

### package.json scripts
Root package.json should have:
- "dev": runs API + Web in parallel via Turborepo
- "build": builds all packages
- "db:migrate": runs Prisma migrations
- "db:seed": runs seed script
- "db:studio": opens Prisma Studio
- "test": runs all tests
- "test:api": backend tests only
- "test:web": frontend tests only
- "lint": ESLint across all packages
- "docker:up": docker-compose up -d
- "docker:down": docker-compose down
```

---

## Quick Reference: Feature Mapping

| GitLab Duo Feature | AADP Module | DB Models | API Routes | Pages |
|---|---|---|---|---|
| Agentic Chat | Agentic Chat | ChatThread, ChatMessage | /api/chat/* | AgenticChat.tsx |
| Agents (built-in + custom) | Agent Catalog | Agent, AgentMcpServer | /api/agents/* | AgentCatalog.tsx, AgentDetail.tsx |
| Flows | Flow Designer | Flow, FlowStage | /api/flows/* | FlowDesigner.tsx, FlowDetail.tsx |
| Execution tracking | Executions | Execution, ExecutionStep, ExecutionLog | /api/executions/* | Executions.tsx, ExecutionDetail.tsx |
| Customization (AGENTS.md, rules) | Custom Rules | CustomRule | /api/custom-rules/* | CustomRules.tsx |
| MCP clients/server | MCP Manager | McpServer, AgentMcpServer | /api/mcp-servers/* | McpManager.tsx |
| Knowledge Graph | — (future phase) | — | — | — |
| AI Catalog | Merged into Agent Catalog | — | — | — |
| Dashboard | Dashboard | — (aggregates) | /api/dashboard/* | Dashboard.tsx |

---

## Build Order Recommendation

```
Phase 0  → Project scaffolding (1 day)
Phase 1  → Database schema + seed (1 day)
Phase 2  → Backend API CRUD (3-4 days)
Phase 3  → Agent orchestration engine (3-4 days)
Phase 4  → Frontend shell + navigation (1 day)
Phase 5  → Dashboard page (1 day)
Phase 6  → Agent Catalog + Detail (2 days)
Phase 7  → Flow Designer + Detail (2-3 days)
Phase 8  → Agentic Chat (2 days)
Phase 9  → Executions pages (1-2 days)
Phase 10 → MCP Manager + Custom Rules (1-2 days)
Phase 11 → Real-time Socket.IO (1-2 days)
Phase 12 → LangGraph trigger integration (1-2 days)
Phase 13 → Testing + production readiness (2-3 days)
Phase 14 → Seed data + DX polish (1 day)

Total estimated: ~3-4 weeks with focused effort
```
