# AADP Agent Studio

**AI-Augmented Delivery Platform** — A full-stack browser-based studio for configuring AI agents, designing multi-agent workflows, and monitoring executions across the software delivery lifecycle.

Built for enterprise engineering teams who want to manage AI-powered SDLC automation through a visual interface instead of config files and CLI prompts.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Frontend Pages](#frontend-pages)
- [Built-in Agents](#built-in-agents)
- [MCP Server Integrations](#mcp-server-integrations)
- [Pre-built Flows](#pre-built-flows)
- [Agent Orchestration Engine](#agent-orchestration-engine)
- [Real-Time Features](#real-time-features)
- [Scripts Reference](#scripts-reference)
- [Development Guide](#development-guide)
- [Contributing](#contributing)

---

## Overview

AADP Agent Studio provides a unified platform where engineering teams can:

- **Configure AI Agents** — Tune models, system prompts, temperature, and MCP tool access through the UI instead of editing `AGENTS.md` or `instructions.md` files
- **Design Multi-Agent Flows** — Visually wire agents into sequential pipelines (e.g., Requirements -> Architecture -> Code -> Test -> Deploy) with trigger configuration
- **Execute & Monitor** — Run flows manually or via webhooks/schedules, track real-time progress with per-stage visibility into prompts, outputs, and token usage
- **Chat with Agents** — Context-aware chat interface that automatically routes queries to the right SDLC agent based on intent
- **Manage MCP Servers** — Register, configure, and health-check Model Context Protocol servers from the browser
- **Define Custom Rules** — Set organizational guardrails and coding standards that get injected into agent system prompts at execution time

---

## Architecture

```
                                        +------------------+
                                        |   External Tools |
                                        |  (Jira, GitHub,  |
                                        |   Jenkins, etc.) |
                                        +--------+---------+
                                                 |
                                           MCP Protocol
                                                 |
+----------+     REST / WebSocket     +----------+---------+     Prisma ORM     +------------+
|          |  <------------------->   |                    |  <-------------->  |            |
|  React   |      Socket.IO          |   Express API      |                    | PostgreSQL |
|  SPA     |      (real-time)         |   (apps/api)       |                    |   (DB)     |
|          |                          |                    |                    |            |
| (Vite +  |                          |  +- Auth (JWT)     |                    +------------+
|  Tailwind|                          |  +- RBAC           |
|  + React |                          |  +- Zod validation |     BullMQ Jobs    +------------+
|  Router) |                          |  +- Rate limiting  |  <-------------->  |            |
|          |                          |  +- Audit logging  |                    |   Redis    |
+----------+                          |                    |                    |            |
                                      +--------+-----------+                    +------------+
                                               |
                                               | imports
                                               |
                                      +--------+-----------+
                                      |   Agent Engine     |
                                      |  (packages/        |
                                      |   agent-engine)    |
                                      |                    |
                                      |  +- Orchestrator   |
                                      |  +- GraphBuilder   |
                                      |  +- PromptBuilder  |
                                      |  +- AgentRunner    |     Anthropic API
                                      |  +- McpClient      |  <-------------->  Claude LLMs
                                      |  +- TriggerManager |
                                      +--------------------+
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite 6, TailwindCSS v4, React Router v7, TanStack Query v5, Zustand v5, Socket.IO Client, Recharts, Lucide Icons, Sonner |
| **Backend** | Node.js 20+, Express 4, TypeScript, Zod, JWT (jsonwebtoken), bcryptjs, Helmet, CORS, express-rate-limit, Pino |
| **Database** | PostgreSQL 16, Prisma ORM 6 |
| **Cache / Queue** | Redis 7, BullMQ, Bull Board |
| **AI / LLM** | Anthropic SDK, LangChain, LangGraph |
| **Real-time** | Socket.IO 4 |
| **MCP** | Model Context Protocol (SSE transport) |
| **Infra** | Docker Compose, Turborepo |
| **Testing** | Vitest, React Testing Library, Supertest |

---

## Project Structure

```
aadp-agent-studio/
├── apps/
│   ├── web/                          # React frontend
│   │   └── src/
│   │       ├── main.tsx              # React root + providers
│   │       ├── App.tsx               # Routes + layout
│   │       ├── styles/globals.css    # Tailwind + design tokens
│   │       ├── lib/
│   │       │   ├── api.ts            # Axios instance + auth interceptor
│   │       │   ├── socket.ts         # Socket.IO client singleton
│   │       │   ├── utils.ts          # cn(), formatters
│   │       │   └── mockData.ts       # Realistic mock data for offline dev
│   │       ├── stores/
│   │       │   ├── auth.store.ts     # Auth state (Zustand)
│   │       │   └── realtime.store.ts # Real-time execution updates (Zustand)
│   │       ├── hooks/                # TanStack Query hooks
│   │       │   ├── useAgents.ts
│   │       │   ├── useFlows.ts
│   │       │   ├── useExecutions.ts
│   │       │   ├── useMcpServers.ts
│   │       │   ├── useCustomRules.ts
│   │       │   ├── useChat.ts
│   │       │   └── useDashboard.ts
│   │       ├── components/
│   │       │   ├── layout/
│   │       │   │   ├── Sidebar.tsx    # Dark sidebar navigation
│   │       │   │   └── AppShell.tsx   # Auth guard + layout wrapper
│   │       │   └── shared/
│   │       │       ├── StatusPill.tsx  # Color-coded status badges
│   │       │       ├── MetricCard.tsx  # Dashboard stat cards
│   │       │       ├── PageHeader.tsx  # Page title + action button
│   │       │       └── AgentIcon.tsx   # Agent icon with color bg
│   │       └── pages/                 # 11 page components
│   │           ├── Login.tsx
│   │           ├── Dashboard.tsx
│   │           ├── AgentCatalog.tsx
│   │           ├── AgentDetail.tsx
│   │           ├── FlowDesigner.tsx
│   │           ├── FlowDetail.tsx
│   │           ├── AgenticChat.tsx
│   │           ├── Executions.tsx
│   │           ├── ExecutionDetail.tsx
│   │           ├── McpManager.tsx
│   │           └── CustomRules.tsx
│   │
│   └── api/                          # Express backend
│       └── src/
│           ├── index.ts              # Server entry point
│           ├── config/env.ts         # Zod-validated env config
│           ├── lib/
│           │   ├── prisma.ts         # Prisma client singleton
│           │   ├── redis.ts          # Redis connection
│           │   ├── socket.ts         # Socket.IO server setup
│           │   └── logger.ts         # Pino logger
│           ├── middleware/
│           │   ├── auth.ts           # JWT verification
│           │   ├── rbac.ts           # Role-based access control
│           │   ├── validate.ts       # Zod request validation
│           │   └── errorHandler.ts   # Global error handler
│           └── routes/               # 8 route modules
│               ├── auth.routes.ts
│               ├── agents.routes.ts
│               ├── flows.routes.ts
│               ├── executions.routes.ts
│               ├── mcpServers.routes.ts
│               ├── customRules.routes.ts
│               ├── chat.routes.ts
│               └── dashboard.routes.ts
│
├── packages/
│   ├── shared/                       # Shared TypeScript types
│   │   └── src/index.ts              # Enums, API types, constants
│   │
│   ├── db/                           # Database layer
│   │   ├── prisma/
│   │   │   ├── schema.prisma         # 15 models, 10 enums
│   │   │   └── seed.ts               # Comprehensive seed data
│   │   └── src/index.ts              # Prisma client export
│   │
│   └── agent-engine/                 # AI orchestration core
│       └── src/
│           ├── index.ts              # Public exports
│           ├── orchestrator.ts       # Flow execution orchestrator
│           ├── graph-builder.ts      # Pipeline compiler
│           ├── prompt-builder.ts     # Prompt assembly + rule injection
│           ├── agent-runner.ts       # Anthropic API caller
│           ├── mcp-client.ts         # MCP SSE client
│           ├── trigger-manager.ts    # BullMQ scheduler + webhook handler
│           └── types.ts              # Engine-specific types
│
├── docker/
│   ├── docker-compose.yml            # PostgreSQL + Redis
│   └── nginx/nginx.conf              # Reverse proxy config
│
├── docs/
│   ├── AADP-Agent-Studio-Build-Instructions (1).md
│   └── aadp-agent-studio.jsx         # UI design reference prototype
│
├── turbo.json                        # Turborepo task config
├── tsconfig.base.json                # Shared TypeScript config
├── package.json                      # Workspace root
└── .env.example                      # Environment template
```

---

## Prerequisites

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **Docker Desktop** (for PostgreSQL and Redis)
- **Anthropic API Key** (for live agent execution)

---

## Quick Start

### 1. Clone and install

```bash
cd "AADP - AI Agent Studio"
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### 3. Start infrastructure

```bash
npm run docker:up        # Starts PostgreSQL 16 + Redis 7
```

### 4. Initialize database

```bash
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed with agents, flows, MCP servers, sample data
```

### 5. Start development

```bash
npm run dev              # Starts API (port 4000) + Web (port 3000)
```

### 6. Open the app

Navigate to **http://localhost:3000**

**Demo login credentials:**
| Email | Password | Role |
|-------|----------|------|
| `admin@aadp.dev` | `password123` | Admin |

> **Note:** The frontend works with embedded mock data even without the backend running. Just run `cd apps/web && npm run dev` to explore the UI.

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `DIRECT_URL` | Yes | — | Direct PostgreSQL URL (for Prisma) |
| `REDIS_URL` | No | `redis://localhost:6379` | Redis connection string |
| `API_PORT` | No | `4000` | API server port |
| `API_BASE_URL` | No | `http://localhost:4000` | API base URL (for webhook URLs) |
| `NODE_ENV` | No | `development` | Environment (development/staging/production) |
| `JWT_SECRET` | Yes | — | JWT signing secret |
| `JWT_REFRESH_SECRET` | Yes | — | Refresh token signing secret |
| `JWT_EXPIRES_IN` | No | `15m` | Access token TTL |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token TTL |
| `ANTHROPIC_API_KEY` | No | — | Anthropic API key (required for live agent execution) |
| `GITHUB_WEBHOOK_SECRET` | No | — | GitHub webhook signature validation |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed CORS origin |
| `VITE_API_URL` | No | `http://localhost:4000` | Frontend API URL |
| `VITE_WS_URL` | No | `ws://localhost:4000` | Frontend WebSocket URL |

---

## Database Schema

15 models organized across 5 domains:

### Auth & RBAC
| Model | Purpose |
|-------|---------|
| **User** | Engineers, team leads, admins (4 roles: ADMIN, TEAM_LEAD, ENGINEER, VIEWER) |
| **Team** | Organizational grouping for users, flows, and executions |
| **Session** | JWT + refresh token sessions |

### Agent Catalog
| Model | Purpose |
|-------|---------|
| **Agent** | AI agent configuration (model, system prompt, temperature, max tokens) |
| **McpServer** | MCP server registry (URL, auth, health status) |
| **AgentMcpServer** | Many-to-many: which agents can use which MCP servers |

### Flow Designer
| Model | Purpose |
|-------|---------|
| **Flow** | Multi-agent workflow definition with trigger config |
| **FlowStage** | Individual stage in a flow (agent, prompt template, order, timeout) |

### Execution Tracking
| Model | Purpose |
|-------|---------|
| **Execution** | A single run of a flow (status, duration, token usage, cost) |
| **ExecutionStep** | Per-stage result within an execution (input, output, prompt sent) |
| **ExecutionLog** | Timestamped log entries per execution |

### Configuration & Chat
| Model | Purpose |
|-------|---------|
| **CustomRule** | Organizational rules injected into agent prompts |
| **ChatThread** | Conversation thread (can be linked to a ticket/PR) |
| **ChatMessage** | Individual message in a thread (user or agent) |
| **AuditLog** | Immutable log of all mutations (who changed what, when) |

---

## API Reference

All endpoints return consistent JSON:
```json
{ "success": true, "data": {}, "meta": { "total": 0, "page": 1, "limit": 20 } }
```

### Authentication
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/login` | Login with email/password | No |
| POST | `/api/auth/refresh` | Refresh JWT token | No |
| POST | `/api/auth/logout` | Invalidate session | Yes |
| GET | `/api/auth/me` | Get current user profile | Yes |

### Agents
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/agents` | List agents (filter by category, status, search) | Any |
| GET | `/api/agents/:slug` | Get agent details with MCP servers | Any |
| POST | `/api/agents` | Create custom agent | Admin, Team Lead |
| PUT | `/api/agents/:slug` | Update agent configuration | Admin, Team Lead |
| PATCH | `/api/agents/:slug/toggle` | Activate/deactivate agent | Admin, Team Lead |
| POST | `/api/agents/:slug/test` | Send test prompt to agent | Any |
| GET | `/api/agents/:slug/stats` | Agent execution statistics | Any |

### Flows
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/flows` | List flows (filter by team, status) | Any |
| GET | `/api/flows/:slug` | Get flow with stages | Any |
| POST | `/api/flows` | Create new flow with stages | Admin, Team Lead |
| PUT | `/api/flows/:slug` | Update flow | Admin, Team Lead |
| DELETE | `/api/flows/:slug` | Soft-delete (deactivate) flow | Admin, Team Lead |
| POST | `/api/flows/:slug/execute` | Trigger flow execution | Any |

### Executions
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/executions` | List executions (filter by status, flow, team, date) | Any |
| GET | `/api/executions/:id` | Get execution with steps and logs | Any |
| POST | `/api/executions/:id/cancel` | Cancel running execution | Any |
| POST | `/api/executions/:id/retry` | Retry failed execution | Any |
| POST | `/api/executions/:id/steps/:stepId/approve` | Approve paused step (human-in-the-loop) | Any |

### MCP Servers
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/mcp-servers` | List all MCP servers | Any |
| POST | `/api/mcp-servers` | Register new MCP server | Admin, Team Lead |
| PUT | `/api/mcp-servers/:id` | Update MCP server config | Admin, Team Lead |
| DELETE | `/api/mcp-servers/:id` | Remove MCP server | Admin |
| POST | `/api/mcp-servers/:id/test` | Test MCP server connection | Any |
| POST | `/api/mcp-servers/:id/health` | Run health check | Any |

### Custom Rules
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/custom-rules` | List rules (filter by scope) | Any |
| POST | `/api/custom-rules` | Create new rule | Admin, Team Lead |
| PUT | `/api/custom-rules/:id` | Update rule | Admin, Team Lead |
| DELETE | `/api/custom-rules/:id` | Delete rule | Admin, Team Lead |
| PATCH | `/api/custom-rules/:id/toggle` | Activate/deactivate rule | Admin, Team Lead |

### Chat
| Method | Path | Description | Role |
|--------|------|-------------|------|
| POST | `/api/chat/threads` | Create new chat thread | Any |
| GET | `/api/chat/threads` | List user's threads | Any |
| GET | `/api/chat/threads/:id` | Get thread with messages | Any |
| POST | `/api/chat/threads/:id/messages` | Send message (triggers agent routing) | Any |
| DELETE | `/api/chat/threads/:id` | Delete thread | Any |

### Dashboard
| Method | Path | Description | Role |
|--------|------|-------------|------|
| GET | `/api/dashboard/stats` | Aggregate metrics | Any |
| GET | `/api/dashboard/activity` | Recent activity feed | Any |
| GET | `/api/dashboard/agent-health` | Agent health with success rates | Any |
| GET | `/api/dashboard/token-usage` | Token/cost usage analytics | Any |

---

## Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Email/password authentication with demo credentials |
| `/` | Dashboard | 4 metric cards, running executions, agent health grid |
| `/agents` | Agent Catalog | 2-column card grid with slide-in detail panel, category filter |
| `/agents/:slug` | Agent Detail | 5-tab config: Overview, Configuration, MCP Tools, Rules, Logs |
| `/flows` | Flow Designer | Tabbed flow selector with horizontal pipeline visualization |
| `/flows/:slug` | Flow Detail | Detailed flow view with execution history |
| `/executions` | Executions | Data table with status filters, progress bars, real-time updates |
| `/executions/:id` | Execution Detail | Pipeline viz, stage detail, log viewer |
| `/chat` | Agentic Chat | Multi-agent chat with thread sidebar, colored agent avatars |
| `/mcp` | MCP Manager | 3-column server card grid with test/configure actions |
| `/rules` | Custom Rules | Toggle list with scope badges, rule editor |

### Design System

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#7F77DD` | Buttons, active states, branding |
| Success | `#1D9E75` | Active status, completed, connected |
| Info | `#378ADD` | Running status, progress bars |
| Warning | `#BA7517` | Monitoring agent, warnings, pending |
| Danger | `#DC2626` | Failed, disconnected, delete actions |
| Sidebar | `#18181B` | Dark sidebar background |

---

## Built-in Agents

| # | Agent | Slug | Model | Category | Color | MCP Tools |
|---|-------|------|-------|----------|-------|-----------|
| 1 | Product Owner | `product-owner` | Claude Sonnet 4 | Requirements | `#7F77DD` | Jira, Confluence |
| 2 | Architecture | `architecture` | Claude Opus 4 | Architecture | `#1D9E75` | GitHub, SonarQube |
| 3 | Test Planning | `test-planning` | Claude Sonnet 4 | Testing | `#D85A30` | Jira, TestRail |
| 4 | Code Generation | `code-generation` | Claude Sonnet 4 | Development | `#378ADD` | GitHub, SonarQube |
| 5 | Deployment | `deployment` | Claude Sonnet 4 | Deployment | `#D4537E` | Jenkins, ArgoCD, AWS Bedrock |
| 6 | QA Dashboard | `qa-dashboard` | Claude Haiku 4.5 | Quality | `#639922` | Jira, Datadog |
| 7 | Monitoring | `monitoring` | Claude Haiku 4.5 | Monitoring | `#BA7517` | Datadog, PagerDuty |

Each agent has a domain-specific system prompt optimized for telecom BSS/OSS engineering contexts. Agents output structured JSON for downstream pipeline consumption.

---

## MCP Server Integrations

| # | Server | Category | Status | SSE Endpoint |
|---|--------|----------|--------|-------------|
| 1 | Jira Cloud | Project Management | Healthy | `https://jira.mcp.aadp.internal/sse` |
| 2 | GitHub Enterprise | Source Control | Healthy | `https://github.mcp.aadp.internal/sse` |
| 3 | Jenkins | CI/CD | Healthy | `https://jenkins.mcp.aadp.internal/sse` |
| 4 | SonarQube | Code Quality | Healthy | `https://sonar.mcp.aadp.internal/sse` |
| 5 | Confluence | Documentation | Unhealthy | `https://confluence.mcp.aadp.internal/sse` |
| 6 | Datadog | Monitoring | Healthy | `https://datadog.mcp.aadp.internal/sse` |
| 7 | ArgoCD | Deployment | Healthy | `https://argocd.mcp.aadp.internal/sse` |
| 8 | TestRail | Testing | Unhealthy | `https://testrail.mcp.aadp.internal/sse` |
| 9 | AWS Bedrock | AI/ML | Healthy | `https://bedrock.mcp.aadp.internal/sse` |
| 10 | PagerDuty | Incident Mgmt | Healthy | `https://pagerduty.mcp.aadp.internal/sse` |

---

## Pre-built Flows

### 1. Feature Development
**Trigger:** Jira ticket assigned | **Stages:** 5
```
Product Owner -> Architecture -> Code Generation -> Test Planning -> Deployment
```
End-to-end flow from requirements interpretation through production deployment.

### 2. Bug Fix Pipeline
**Trigger:** PagerDuty alert | **Stages:** 4
```
Monitoring -> Code Generation -> Test Planning -> Deployment
```
Incident triage, fix generation, regression testing, and hotfix deployment.

### 3. Code Review & Security
**Trigger:** PR created | **Stages:** 3
```
Architecture -> Test Planning -> QA Dashboard
```
Architecture review, security scanning, test coverage analysis, and quality gate.

### 4. Sprint Retrospective
**Trigger:** Scheduled (cron) | **Stages:** 3
```
QA Dashboard -> Monitoring -> Product Owner
```
Sprint metrics collection, production health summary, and retrospective insights.

---

## Agent Orchestration Engine

The `@aadp/agent-engine` package handles all AI execution:

| Component | Responsibility |
|-----------|---------------|
| **Orchestrator** | Executes flows end-to-end, manages lifecycle callbacks, accumulates token usage |
| **GraphBuilder** | Compiles Flow definitions into sequential pipeline executors (LangGraph-compatible) |
| **PromptBuilder** | Assembles final prompts: base system prompt + custom rules (priority-sorted) + flow context + template variables |
| **AgentRunner** | Calls Anthropic Messages API with model config, tracks token usage and cost |
| **McpClient** | SSE client for connecting to MCP servers and invoking tools |
| **TriggerManager** | BullMQ-based scheduler for cron flows + webhook queue processor |

### Prompt Assembly Order
```
1. Agent's base system prompt
2. Organizational rules (## Organizational Rules section)
   - "All agents" scope rules first
   - Agent-specific rules second
   - Sorted by priority (descending)
3. Flow context (stage name, trigger reference)
4. Previous stage outputs (from pipeline state)
5. Stage-specific prompt template (with {{variable}} substitution)
```

---

## Real-Time Features

Socket.IO namespace: `/studio`

| Event | Direction | Description |
|-------|-----------|-------------|
| `execution:started` | Server -> Client | New execution begins |
| `execution:step:started` | Server -> Client | Stage begins processing |
| `execution:step:completed` | Server -> Client | Stage finished with result |
| `execution:step:failed` | Server -> Client | Stage failed with error |
| `execution:completed` | Server -> Client | Entire flow completed |
| `execution:failed` | Server -> Client | Flow failed |
| `execution:paused` | Server -> Client | Waiting for human approval |
| `agent:health:changed` | Server -> Client | Agent status/health update |
| `mcp:health:changed` | Server -> Client | MCP server health update |
| `chat:response:token` | Server -> Client | Streaming chat token |
| `chat:response:complete` | Server -> Client | Chat response finished |

---

## Scripts Reference

Run from the project root:

| Script | Description |
|--------|-------------|
| `npm run dev` | Start API + Web dev servers (via Turborepo) |
| `npm run build` | Build all packages and apps |
| `npm run lint` | ESLint across all packages |
| `npm run test` | Run all tests |
| `npm run test:api` | Backend tests only |
| `npm run test:web` | Frontend tests only |
| `npm run db:generate` | Generate Prisma client from schema |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
| `npm run docker:up` | Start PostgreSQL + Redis containers |
| `npm run docker:down` | Stop infrastructure containers |
| `npm run clean` | Remove all dist/ and .turbo/ directories |

---

## Development Guide

### Frontend-only development (no backend needed)

```bash
cd apps/web
npm run dev
```

The frontend includes comprehensive mock data covering all 7 agents, 4 flows, 10 MCP servers, 5 sample executions, chat threads, and custom rules. Every page renders fully with realistic data.

### Full-stack development

```bash
# Terminal 1: Infrastructure
npm run docker:up

# Terminal 2: Database setup (first time only)
npm run db:generate
npm run db:migrate
npm run db:seed

# Terminal 3: Dev servers
npm run dev
```

### Adding a new agent

1. Add the agent configuration in the seed file (`packages/db/prisma/seed.ts`)
2. The agent will appear in the Agent Catalog automatically
3. Configure MCP tool associations via the UI or seed
4. Add to flows via the Flow Designer

### Adding a new MCP server

1. Register via the MCP Manager UI (`/mcp`) or POST `/api/mcp-servers`
2. Configure auth credentials
3. Test connection to verify tool availability
4. Attach to agents via the Agent Detail page

### RBAC Roles

| Role | Permissions |
|------|------------|
| **Admin** | Full access: manage agents, flows, MCP servers, rules, users, teams |
| **Team Lead** | Create/edit agents, flows, and rules. Execute flows. Manage team members |
| **Engineer** | Execute flows, chat with agents, view all data |
| **Viewer** | Read-only access to all pages |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Run tests (`npm run test`)
5. Build to verify (`npm run build`)
6. Submit a pull request

### Code Conventions

- TypeScript strict mode across all packages
- ES modules with `.js` extensions in imports
- Zod schemas for all API request validation
- TanStack Query hooks for all data fetching
- Zustand stores for client-side state
- Prisma for all database operations
- Consistent API response format: `{ success, data, error, meta }`

---

## License

Internal / Proprietary

---

Built with Claude by the AADP Platform Engineering team.
