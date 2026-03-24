# AADP — AI-Augmented Delivery Platform

An end-to-end AI-powered software delivery platform that orchestrates six specialized agents across the full engineering lifecycle — from epic intake to production monitoring. Each agent connects to your toolchain, reasons over your data with Claude, and produces structured, auditable artifacts with human-in-the-loop gates at every stage.

Built for large-scale engineering organisations (800+ engineers) operating within SAFe / Agile frameworks and telecom-grade compliance requirements.

## Why AADP?

Traditional delivery workflows are fragmented across dozens of tools — Jira, Confluence, GitHub, Jenkins, Datadog, PagerDuty — with manual handoffs at every stage. AADP unifies these into a single intelligent pipeline:

- **PO writes an epic** → stories, estimates, sprint plans, and risk registers are generated in seconds
- **Stories get approved** → architecture specs, ADRs, and OpenAPI contracts materialise automatically
- **Specs are finalised** → test strategies, BDD scenarios, and automation scripts are scaffolded
- **Tests pass** → production-grade code with unit tests and static analysis is generated
- **Code merges** → CI/CD pipelines orchestrate deployment with automated smoke and regression testing
- **Services go live** → anomalies are detected, traces correlated, RCA performed, and fixes recommended

Each step produces structured artifacts that feed into the next agent, creating a continuous delivery intelligence loop.

## Agent Registry

| # | Agent | What It Does | Key Outputs |
|---|-------|-------------|-------------|
| 1 | **Product Owner** | Reads Jira epics, decomposes into INVEST-compliant user stories | User stories, story points, acceptance criteria (Gherkin), sprint plan, risk register |
| 2 | **Arch & Tech Spec** | Generates architecture specifications from approved stories | HLD, LLD, ADRs, OpenAPI 3.0 contracts, Mermaid diagrams (system context + sequence) |
| 3 | **Test Planning** | Creates comprehensive test plans from stories and acceptance criteria | Test strategy, test suites, BDD scenarios, Playwright/Pytest/Jest automation scripts |
| 4 | **Code Generation** | Scaffolds production code with tests and static analysis | NestJS project scaffold, service implementations, unit tests, PR summary, SonarQube report |
| 5 | **Deployment** | Orchestrates CI/CD pipelines and deploys to target environments | Pipeline execution (5 stages), environment config, smoke/regression/perf results, rollback plan |
| 6 | **Monitoring & Triage** | Detects anomalies, correlates signals, performs root cause analysis | Anomaly alerts, distributed traces, RCA with timeline, fix recommendations, auto-created Jira defects |

## Architecture

```
frontend/
  index.html              App shell — sidebar nav, agent cards, slide-over panel
  assets/
    app.js                State management, agent flows, API orchestration (1100+ lines)
    styles.css            Design system — dark/light themes, CSS custom properties

backend/src/
  server.js               Express server — route registration, static hosting
  config.js               Environment config (port, API keys, model selection)
  routes/
    poAgentRoutes.js      PO Agent endpoints
    archAgentRoutes.js    Architecture Agent endpoints
    testAgentRoutes.js    Test Planning Agent endpoints
    codeAgentRoutes.js    Code Generation Agent endpoints
    deployAgentRoutes.js  Deployment Agent endpoints
    monitorAgentRoutes.js Monitoring Agent endpoints
  controllers/            Request handlers (one per agent)
  services/               Business logic + Anthropic API integration (one per agent)
  data/                   Mock data generators (one per agent)
  utils/
    markdownExporter.js   Markdown export utility
```

Each agent follows the same layered pattern: **Route → Controller → Service → Mock Data / LLM**. When an Anthropic API key is configured, agents call Claude for generation; otherwise they return high-fidelity mock data so the platform is fully functional without any external dependencies.

## API Endpoints

### PO Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/po-agent/connect` | Validate Jira connection credentials |
| `GET` | `/api/po-agent/epics` | List available epics |
| `POST` | `/api/po-agent/generate` | Generate story decomposition from epic |
| `POST` | `/api/po-agent/export/markdown` | Export report as markdown |

### Arch & Tech Spec Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/arch-agent/stories` | List user stories for architecture input |
| `POST` | `/api/arch-agent/generate` | Generate architecture specification |

### Test Planning Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/test-agent/stories` | List stories with acceptance criteria |
| `POST` | `/api/test-agent/generate` | Generate test plan |

### Code Generation Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/code-agent/stories` | List stories for implementation |
| `POST` | `/api/code-agent/generate` | Generate code scaffold |

### Deployment Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/deploy-agent/artifacts` | List build artifacts |
| `POST` | `/api/deploy-agent/generate` | Generate deployment report |

### Monitoring & Triage Agent
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/monitor-agent/services` | List monitored services |
| `POST` | `/api/monitor-agent/generate` | Generate triage report |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ (ES Modules) |
| Backend | Express.js 4 |
| Frontend | Vanilla JavaScript — no build step, no framework |
| AI Backbone | Anthropic Claude API (Sonnet 4 / 3.5 Sonnet) |
| Styling | CSS custom properties, IBM Plex Mono + DM Sans |
| Theming | Dark mode (default) + light mode with localStorage persistence |

## Getting Started

### Prerequisites

- Node.js 18.17.0 or later
- npm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd "AI Engineering Platform"

# Install dependencies
npm install

# Copy environment template
copy .env.example .env
```

### Configuration

Edit `.env` to configure:

```env
PORT=3000                              # Server port
NODE_ENV=development                   # Environment
ANTHROPIC_API_KEY=                     # Optional — leave empty for mock mode
DEFAULT_MODEL=claude-sonnet-4-20250514 # Claude model for generation
```

### Run

```bash
# Development (hot reload)
npm run dev

# Production
npm start
```

Open **http://localhost:3000** in your browser.

### Mock Mode vs LLM Mode

- **Without `ANTHROPIC_API_KEY`**: All agents return rich, pre-built mock data. The platform is fully functional and demonstrates the complete workflow without any API costs.
- **With `ANTHROPIC_API_KEY`**: Agents call Claude to generate real artifacts. If an API call fails, the agent gracefully falls back to mock data.

## Usage

1. **Select an agent** from the sidebar or click its card on the home screen
2. **Select input items** — epics, stories, artifacts, or services depending on the agent
3. **Generate** — watch the animated progress as the agent reasons through each step
4. **Review the report** — explore structured outputs with expandable sections
5. **Export** — PDF, markdown, or simulate publishing to Jira / Confluence / Slack

## Design Principles

- **Mock-first development** — every agent works without external dependencies, making the platform easy to demo, test, and extend
- **Adapter-ready architecture** — replacing mock data with real Jira MCP, GitHub, or Datadog integrations is a matter of swapping service adapters
- **Human-in-the-loop** — agents produce artifacts for review, not autonomous execution; every output has an approval gate
- **Domain-specific AI** — prompts are tuned for telecom engineering (5G, network slicing, BSS, TMForum) and SAFe methodology
- **Progressive disclosure** — agents chain together conceptually (PO → Arch → Test → Code → Deploy → Monitor) but each works independently

## License

Internal use only.
