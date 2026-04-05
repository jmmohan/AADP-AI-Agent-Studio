import { useState, useEffect, useRef } from "react";

const AGENTS = [
  { id: "po", name: "Product Owner", icon: "📋", color: "#7F77DD", desc: "Interprets requirements, generates user stories, acceptance criteria", status: "active", model: "Claude Sonnet 4", tools: ["Jira MCP", "Confluence MCP"], lastRun: "2 min ago", successRate: 94 },
  { id: "arch", name: "Architecture", icon: "🏗️", color: "#1D9E75", desc: "Evaluates design patterns, generates architecture decision records", status: "active", model: "Claude Opus 4", tools: ["GitHub MCP", "SonarQube MCP"], lastRun: "8 min ago", successRate: 91 },
  { id: "test", name: "Test Planning", icon: "🧪", color: "#D85A30", desc: "Creates test strategies, generates test cases from acceptance criteria", status: "active", model: "Claude Sonnet 4", tools: ["Jira MCP", "TestRail MCP"], lastRun: "15 min ago", successRate: 97 },
  { id: "code", name: "Code Generation", icon: "⚡", color: "#378ADD", desc: "Generates production code following org conventions and patterns", status: "active", model: "Claude Sonnet 4", tools: ["GitHub MCP", "NPM Registry"], lastRun: "1 min ago", successRate: 88 },
  { id: "deploy", name: "Deployment", icon: "🚀", color: "#D4537E", desc: "Manages CI/CD pipelines, infrastructure as code, release automation", status: "idle", model: "Claude Sonnet 4", tools: ["Jenkins MCP", "ArgoCD MCP", "AWS MCP"], lastRun: "1 hr ago", successRate: 96 },
  { id: "qa", name: "QA / PM Dashboard", icon: "📊", color: "#639922", desc: "Aggregates quality metrics, generates sprint reports, tracks velocity", status: "active", model: "Claude Haiku 4.5", tools: ["Jira MCP", "Grafana MCP"], lastRun: "5 min ago", successRate: 99 },
  { id: "mon", name: "Monitoring", icon: "🔍", color: "#BA7517", desc: "Watches production health, triggers incident response, auto-remediation", status: "active", model: "Claude Haiku 4.5", tools: ["Datadog MCP", "PagerDuty MCP"], lastRun: "30 sec ago", successRate: 98 },
];

const FLOWS = [
  { id: "f1", name: "Feature Development", desc: "End-to-end: requirement → architecture → code → test → deploy", agents: ["po", "arch", "code", "test", "deploy"], status: "running", progress: 68, trigger: "Jira ticket assigned" },
  { id: "f2", name: "Bug Fix Pipeline", desc: "Triage → root cause → fix → regression test → hotfix deploy", agents: ["mon", "code", "test", "deploy"], status: "idle", progress: 0, trigger: "PagerDuty alert" },
  { id: "f3", name: "Code Review & Security", desc: "Static analysis → security scan → review → approval", agents: ["arch", "test", "qa"], status: "running", progress: 42, trigger: "PR created" },
  { id: "f4", name: "Sprint Retrospective", desc: "Collect metrics → analyze velocity → generate insights → suggest improvements", agents: ["qa", "mon", "po"], status: "idle", progress: 0, trigger: "Sprint end (scheduled)" },
];

const MCP_SERVERS = [
  { id: "m1", name: "Jira Cloud", category: "Project Management", status: "connected", icon: "🎫", url: "https://jira.mcp.aadp.internal/sse" },
  { id: "m2", name: "GitHub Enterprise", category: "Source Control", status: "connected", icon: "🐙", url: "https://github.mcp.aadp.internal/sse" },
  { id: "m3", name: "Jenkins", category: "CI/CD", status: "connected", icon: "🔧", url: "https://jenkins.mcp.aadp.internal/sse" },
  { id: "m4", name: "SonarQube", category: "Code Quality", status: "connected", icon: "📐", url: "https://sonar.mcp.aadp.internal/sse" },
  { id: "m5", name: "Confluence", category: "Documentation", status: "disconnected", icon: "📝", url: "https://confluence.mcp.aadp.internal/sse" },
  { id: "m6", name: "Datadog", category: "Monitoring", status: "connected", icon: "📡", url: "https://datadog.mcp.aadp.internal/sse" },
  { id: "m7", name: "ArgoCD", category: "Deployment", status: "connected", icon: "🎯", url: "https://argocd.mcp.aadp.internal/sse" },
  { id: "m8", name: "TestRail", category: "Testing", status: "disconnected", icon: "✅", url: "https://testrail.mcp.aadp.internal/sse" },
  { id: "m9", name: "AWS Bedrock", category: "AI/ML", status: "connected", icon: "☁️", url: "https://bedrock.mcp.aadp.internal/sse" },
  { id: "m10", name: "PagerDuty", category: "Incident Mgmt", status: "connected", icon: "🚨", url: "https://pagerduty.mcp.aadp.internal/sse" },
];

const EXECUTIONS = [
  { id: "e1", flow: "Feature Development", ticket: "BSS-4521", status: "running", started: "10:42 AM", duration: "18 min", currentAgent: "Code Generation", steps: 5, completedSteps: 3 },
  { id: "e2", flow: "Code Review & Security", ticket: "PR #892", status: "running", started: "10:55 AM", duration: "5 min", currentAgent: "Architecture", steps: 3, completedSteps: 1 },
  { id: "e3", flow: "Bug Fix Pipeline", ticket: "INC-0087", status: "completed", started: "9:30 AM", duration: "34 min", currentAgent: "—", steps: 4, completedSteps: 4 },
  { id: "e4", flow: "Feature Development", ticket: "BSS-4519", status: "completed", started: "8:15 AM", duration: "52 min", currentAgent: "—", steps: 5, completedSteps: 5 },
  { id: "e5", flow: "Sprint Retrospective", ticket: "Sprint-24", status: "failed", started: "Yesterday", duration: "12 min", currentAgent: "—", steps: 4, completedSteps: 2 },
];

const CHAT_MESSAGES = [
  { role: "user", text: "What's the status of BSS-4521 feature development?" },
  { role: "agent", agent: "qa", text: "BSS-4521 \"Customer Self-Service Portal\" is currently in the Code Generation phase. Here's the breakdown:\n\n• Requirements: ✅ 12 user stories generated, all approved\n• Architecture: ✅ ADR-047 created, microservice pattern selected\n• Code Generation: 🔄 3 of 5 services scaffolded (auth, profile, billing pending)\n• Testing: ⏳ Waiting for code completion\n• Deployment: ⏳ Staging env pre-provisioned via OCDW\n\nEstimated completion: ~25 minutes. Want me to show the architecture diagram or prioritize any specific service?" },
  { role: "user", text: "Show me the test coverage plan for the completed services" },
  { role: "agent", agent: "test", text: "Here's the test coverage plan for the 3 completed services:\n\n**Order Service** — 47 test cases\n  Unit: 28 | Integration: 12 | E2E: 7\n  Coverage target: 92%\n\n**Notification Service** — 31 test cases\n  Unit: 19 | Integration: 8 | E2E: 4\n  Coverage target: 95%\n\n**Gateway Service** — 23 test cases\n  Unit: 14 | Integration: 6 | E2E: 3\n  Coverage target: 90%\n\nAll test cases generated from acceptance criteria in BSS-4521 user stories. Synthetic test data will be provisioned via STDP. Should I execute the test suite now or wait for full code completion?" },
];

const CUSTOM_RULES = [
  { id: "r1", scope: "All Agents", rule: "Follow telecom BSS/OSS naming conventions for all generated artifacts" },
  { id: "r2", scope: "Code Generation", rule: "Use PERN stack patterns. All APIs must follow OpenAPI 3.1 spec" },
  { id: "r3", scope: "Architecture", rule: "Prefer microservice decomposition. Max 3 synchronous hops per request path" },
  { id: "r4", scope: "Test Planning", rule: "Minimum 85% code coverage. All BSS domain flows require E2E tests" },
  { id: "r5", scope: "Deployment", rule: "All deployments must pass SonarQube quality gate. Zero critical vulnerabilities" },
  { id: "r6", scope: "Monitoring", rule: "Auto-create PagerDuty incident for P1/P2 alerts. Attempt auto-remediation for known patterns" },
];

// ─── Sidebar Nav ───
function Sidebar({ active, onNav }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: "◫" },
    { id: "agents", label: "Agent catalog", icon: "◉" },
    { id: "flows", label: "Flow designer", icon: "⬡" },
    { id: "chat", label: "Agentic chat", icon: "◈" },
    { id: "executions", label: "Executions", icon: "▶" },
    { id: "mcp", label: "MCP manager", icon: "⬢" },
    { id: "rules", label: "Custom rules", icon: "☰" },
  ];
  return (
    <div style={{ width: 220, minHeight: "100vh", background: "#18181B", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid #27272A" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #7F77DD, #378ADD)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff" }}>A</div>
          <div>
            <div style={{ color: "#FAFAFA", fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>AADP</div>
            <div style={{ color: "#71717A", fontSize: 11 }}>Agent Studio</div>
          </div>
        </div>
      </div>
      <nav style={{ padding: "8px 8px", flex: 1 }}>
        {items.map(it => (
          <button key={it.id} onClick={() => onNav(it.id)} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px",
            background: active === it.id ? "#27272A" : "transparent", border: "none",
            borderRadius: 6, color: active === it.id ? "#FAFAFA" : "#A1A1AA",
            fontSize: 13, cursor: "pointer", marginBottom: 2, transition: "all 0.15s",
            fontFamily: "inherit"
          }}>
            <span style={{ fontSize: 14, opacity: active === it.id ? 1 : 0.6, width: 20, textAlign: "center" }}>{it.icon}</span>
            {it.label}
          </button>
        ))}
      </nav>
      <div style={{ padding: "12px 16px", borderTop: "1px solid #27272A", color: "#52525B", fontSize: 11 }}>
        v0.1.0 · 6 teams · 832 engineers
      </div>
    </div>
  );
}

// ─── Metric Card ───
function Metric({ label, value, sub, color }) {
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: "14px 16px", flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 600, color: color || "var(--color-text-primary)", letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// ─── Status Pill ───
function StatusPill({ status }) {
  const map = {
    active: { bg: "#DCFCE7", color: "#166534", label: "Active" },
    running: { bg: "#DBEAFE", color: "#1E40AF", label: "Running" },
    idle: { bg: "#F3F4F6", color: "#6B7280", label: "Idle" },
    connected: { bg: "#DCFCE7", color: "#166534", label: "Connected" },
    disconnected: { bg: "#FEE2E2", color: "#991B1B", label: "Disconnected" },
    completed: { bg: "#DCFCE7", color: "#166534", label: "Completed" },
    failed: { bg: "#FEE2E2", color: "#991B1B", label: "Failed" },
  };
  const s = map[status] || map.idle;
  return <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, background: s.bg, color: s.color, fontWeight: 500 }}>{s.label}</span>;
}

// ─── Dashboard View ───
function DashboardView() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Dashboard</h2>
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Real-time overview of AADP Agent Studio</p>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <Metric label="Active agents" value="6 / 7" sub="Deployment agent idle" />
        <Metric label="Flows running" value="2" sub="Feature Dev, Code Review" color="#378ADD" />
        <Metric label="Tasks today" value="47" sub="↑ 12% vs yesterday" color="#1D9E75" />
        <Metric label="Avg success rate" value="94.7%" sub="Across all agents" color="#7F77DD" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "var(--color-text-primary)" }}>Running executions</div>
          {EXECUTIONS.filter(e => e.status === "running").map(e => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>{e.ticket}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{e.flow} · {e.currentAgent}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 60, height: 4, background: "#E5E7EB", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${(e.completedSteps / e.steps) * 100}%`, height: "100%", background: "#378ADD", borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{e.completedSteps}/{e.steps}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "var(--color-text-primary)" }}>Agent health</div>
          {AGENTS.map(a => (
            <div key={a.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.status === "active" ? "#22C55E" : "#9CA3AF" }} />
                <span style={{ fontSize: 13, color: "var(--color-text-primary)" }}>{a.icon} {a.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{a.successRate}%</span>
                <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{a.lastRun}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Agent Catalog View ───
function AgentCatalogView() {
  const [selected, setSelected] = useState(null);
  const agent = AGENTS.find(a => a.id === selected);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Agent catalog</h2>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Configure and manage SDLC agents. Click any agent to see details.</p>
        </div>
        <button style={{ fontSize: 13, padding: "8px 16px", background: "#7F77DD", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>+ Create custom agent</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 340px" : "1fr 1fr", gap: 14, transition: "all 0.2s" }}>
        <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr" : "1fr 1fr", gap: 12 }}>
          {AGENTS.map(a => (
            <div key={a.id} onClick={() => setSelected(selected === a.id ? null : a.id)} style={{
              background: "var(--color-background-primary)", border: selected === a.id ? "2px solid #7F77DD" : "0.5px solid var(--color-border-tertiary)",
              borderRadius: 10, padding: 16, cursor: "pointer", transition: "all 0.15s"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20 }}>{a.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)" }}>{a.name}</span>
                </div>
                <StatusPill status={a.status} />
              </div>
              <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 10px", lineHeight: 1.5 }}>{a.desc}</p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}>{a.model}</span>
                {a.tools.map(t => <span key={t} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--color-background-secondary)", color: "var(--color-text-tertiary)" }}>{t}</span>)}
              </div>
            </div>
          ))}
        </div>

        {agent && (
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: 20, position: "sticky", top: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 22 }}>{agent.icon}</div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer", fontSize: 16 }}>✕</button>
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 4px", color: "var(--color-text-primary)" }}>{agent.name} Agent</h3>
            <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>{agent.desc}</p>

            <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 16 }}>
              {[
                ["Model", agent.model],
                ["Status", agent.status],
                ["Success rate", `${agent.successRate}%`],
                ["Last run", agent.lastRun],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <span style={{ color: "var(--color-text-tertiary)" }}>{k}</span>
                  <span style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 8 }}>MCP tools</div>
            {agent.tools.map(t => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E" }} />{t}
              </div>
            ))}

            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button style={{ flex: 1, fontSize: 12, padding: "8px", background: "#7F77DD", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Configure</button>
              <button style={{ flex: 1, fontSize: 12, padding: "8px", background: "transparent", color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>View logs</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Flow Designer View ───
function FlowDesignerView() {
  const [activeFlow, setActiveFlow] = useState("f1");
  const flow = FLOWS.find(f => f.id === activeFlow);
  const flowAgents = flow ? flow.agents.map(id => AGENTS.find(a => a.id === id)) : [];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Flow designer</h2>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Orchestrate multi-agent workflows visually</p>
        </div>
        <button style={{ fontSize: 13, padding: "8px 16px", background: "#1D9E75", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>+ New flow</button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {FLOWS.map(f => (
          <button key={f.id} onClick={() => setActiveFlow(f.id)} style={{
            padding: "8px 16px", fontSize: 12, borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
            background: activeFlow === f.id ? "#18181B" : "var(--color-background-secondary)",
            color: activeFlow === f.id ? "#fff" : "var(--color-text-secondary)",
            border: "none", fontWeight: activeFlow === f.id ? 500 : 400, transition: "all 0.15s"
          }}>
            {f.name}
          </button>
        ))}
      </div>

      {flow && (
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>{flow.name}</h3>
            <StatusPill status={flow.status} />
          </div>
          <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px" }}>{flow.desc}</p>
          <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", margin: "0 0 20px" }}>Trigger: {flow.trigger}</p>

          {flow.status === "running" && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 4 }}>
                <span>Progress</span><span>{flow.progress}%</span>
              </div>
              <div style={{ height: 6, background: "#E5E7EB", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${flow.progress}%`, height: "100%", background: "linear-gradient(90deg, #378ADD, #7F77DD)", borderRadius: 3, transition: "width 0.5s" }} />
              </div>
            </div>
          )}

          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 14 }}>Pipeline stages</div>

          <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto", paddingBottom: 8 }}>
            {flowAgents.map((a, i) => {
              const isCompleted = flow.status === "running" && i < Math.floor(flowAgents.length * flow.progress / 100);
              const isCurrent = flow.status === "running" && i === Math.floor(flowAgents.length * flow.progress / 100);
              return (
                <div key={a.id} style={{ display: "flex", alignItems: "center" }}>
                  <div style={{
                    background: isCompleted ? "#DCFCE7" : isCurrent ? "#DBEAFE" : "var(--color-background-secondary)",
                    border: isCurrent ? "2px solid #378ADD" : "0.5px solid var(--color-border-tertiary)",
                    borderRadius: 10, padding: "14px 18px", textAlign: "center", minWidth: 100,
                    transition: "all 0.2s", position: "relative"
                  }}>
                    {isCurrent && <div style={{ position: "absolute", top: -8, right: -8, width: 16, height: 16, borderRadius: "50%", background: "#378ADD", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 8, color: "#fff" }}>▶</span>
                    </div>}
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{a.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--color-text-primary)" }}>{a.name}</div>
                    <div style={{ fontSize: 10, color: isCompleted ? "#166534" : isCurrent ? "#1E40AF" : "var(--color-text-tertiary)", marginTop: 2 }}>
                      {isCompleted ? "✓ Done" : isCurrent ? "Running..." : "Pending"}
                    </div>
                  </div>
                  {i < flowAgents.length - 1 && (
                    <div style={{ width: 32, height: 2, background: isCompleted ? "#22C55E" : "var(--color-border-tertiary)", margin: "0 -1px", flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button style={{ fontSize: 12, padding: "8px 20px", background: flow.status === "running" ? "#DC2626" : "#1D9E75", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>
              {flow.status === "running" ? "⏹ Stop flow" : "▶ Run flow"}
            </button>
            <button style={{ fontSize: 12, padding: "8px 20px", background: "transparent", color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Edit pipeline</button>
            <button style={{ fontSize: 12, padding: "8px 20px", background: "transparent", color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Clone</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Agentic Chat View ───
function AgenticChatView() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(CHAT_MESSAGES);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: "user", text: input }, { role: "agent", agent: "po", text: "Let me check on that for you. I'm coordinating with the relevant agents to gather the information...\n\n(This is a prototype — in production, this would route to the appropriate SDLC agent based on your query context.)" }]);
    setInput("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 48px)" }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Agentic chat</h2>
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Context-aware chat that routes queries to the right SDLC agent</p>
      </div>

      <div style={{ flex: 1, overflowY: "auto", marginBottom: 16, paddingRight: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 16, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            {m.role === "agent" && (
              <div style={{ width: 32, height: 32, borderRadius: 8, background: AGENTS.find(a => a.id === m.agent)?.color || "#7F77DD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                {AGENTS.find(a => a.id === m.agent)?.icon || "🤖"}
              </div>
            )}
            <div style={{
              maxWidth: "75%", padding: "12px 16px", borderRadius: 12,
              background: m.role === "user" ? "#18181B" : "var(--color-background-secondary)",
              color: m.role === "user" ? "#FAFAFA" : "var(--color-text-primary)",
              fontSize: 13, lineHeight: 1.65, whiteSpace: "pre-wrap"
            }}>
              {m.role === "agent" && <div style={{ fontSize: 11, fontWeight: 600, color: AGENTS.find(a => a.id === m.agent)?.color, marginBottom: 6 }}>{AGENTS.find(a => a.id === m.agent)?.name} Agent</div>}
              {m.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div style={{ display: "flex", gap: 8, padding: "12px 0 0", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask about any SDLC task, ticket, or agent..."
          style={{ flex: 1, padding: "10px 14px", fontSize: 13, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", outline: "none", fontFamily: "inherit" }} />
        <button onClick={send} style={{ padding: "10px 20px", fontSize: 13, background: "#7F77DD", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Send</button>
      </div>
    </div>
  );
}

// ─── Executions View ───
function ExecutionsView() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Executions</h2>
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Track all agent flow executions across teams</p>
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 100px 90px 80px 90px 110px", padding: "10px 16px", background: "var(--color-background-secondary)", fontSize: 11, fontWeight: 600, color: "var(--color-text-tertiary)", gap: 8 }}>
          <span>Ticket / Flow</span><span>Current agent</span><span>Status</span><span>Started</span><span>Duration</span><span>Progress</span><span>Actions</span>
        </div>
        {EXECUTIONS.map(e => (
          <div key={e.id} style={{ display: "grid", gridTemplateColumns: "1fr 140px 100px 90px 80px 90px 110px", padding: "12px 16px", borderTop: "0.5px solid var(--color-border-tertiary)", fontSize: 12, alignItems: "center", gap: 8 }}>
            <div>
              <div style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{e.ticket}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{e.flow}</div>
            </div>
            <span style={{ color: "var(--color-text-secondary)" }}>{e.currentAgent}</span>
            <StatusPill status={e.status} />
            <span style={{ color: "var(--color-text-secondary)" }}>{e.started}</span>
            <span style={{ color: "var(--color-text-secondary)" }}>{e.duration}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 40, height: 4, background: "#E5E7EB", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ width: `${(e.completedSteps / e.steps) * 100}%`, height: "100%", background: e.status === "failed" ? "#DC2626" : e.status === "completed" ? "#22C55E" : "#378ADD", borderRadius: 2 }} />
              </div>
              <span style={{ fontSize: 10, color: "var(--color-text-tertiary)" }}>{e.completedSteps}/{e.steps}</span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button style={{ fontSize: 11, padding: "4px 10px", background: "transparent", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "inherit" }}>Logs</button>
              {e.status === "running" && <button style={{ fontSize: 11, padding: "4px 10px", background: "transparent", border: "0.5px solid #DC2626", borderRadius: 4, cursor: "pointer", color: "#DC2626", fontFamily: "inherit" }}>Stop</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MCP Manager View ───
function MCPManagerView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>MCP manager</h2>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Manage Model Context Protocol server connections — no config files needed</p>
        </div>
        <button style={{ fontSize: 13, padding: "8px 16px", background: "#378ADD", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>+ Add MCP server</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {MCP_SERVERS.map(m => (
          <div key={m.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18 }}>{m.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{m.category}</div>
                </div>
              </div>
              <StatusPill status={m.status} />
            </div>
            <div style={{ fontSize: 10, color: "var(--color-text-tertiary)", fontFamily: "monospace", background: "var(--color-background-secondary)", padding: "6px 8px", borderRadius: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {m.url}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              <button style={{ flex: 1, fontSize: 11, padding: "6px", background: "transparent", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "inherit" }}>
                {m.status === "connected" ? "Configure" : "Connect"}
              </button>
              <button style={{ flex: 1, fontSize: 11, padding: "6px", background: "transparent", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "inherit" }}>Test</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Custom Rules View ───
function CustomRulesView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "var(--color-text-primary)" }}>Custom rules</h2>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Define organizational guardrails and coding standards — replaces AGENTS.md files</p>
        </div>
        <button style={{ fontSize: 13, padding: "8px 16px", background: "#BA7517", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>+ Add rule</button>
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, overflow: "hidden" }}>
        {CUSTOM_RULES.map((r, i) => (
          <div key={r.id} style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "14px 16px", borderTop: i ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
            <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 4, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", fontWeight: 500, whiteSpace: "nowrap", marginTop: 1 }}>{r.scope}</span>
            <p style={{ fontSize: 13, color: "var(--color-text-primary)", margin: 0, lineHeight: 1.5, flex: 1 }}>{r.rule}</p>
            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              <button style={{ fontSize: 11, padding: "4px 10px", background: "transparent", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "inherit" }}>Edit</button>
              <button style={{ fontSize: 11, padding: "4px 10px", background: "transparent", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer", color: "#DC2626", fontFamily: "inherit" }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: 16, marginTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 8 }}>How rules work</div>
        <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
          Rules are injected into agent system prompts at execution time. "All Agents" rules apply globally. Scoped rules apply only to the named agent. Rules are version-controlled and auditable — every change is logged with the author and timestamp. This replaces the need for AGENTS.md or instructions.md files in your repositories.
        </div>
      </div>
    </div>
  );
}

// ─── Main App ───
export default function AADPAgentStudio() {
  const [view, setView] = useState("dashboard");

  const views = {
    dashboard: <DashboardView />,
    agents: <AgentCatalogView />,
    flows: <FlowDesignerView />,
    chat: <AgenticChatView />,
    executions: <ExecutionsView />,
    mcp: <MCPManagerView />,
    rules: <CustomRulesView />,
  };

  return (
    <div style={{ display: "flex", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', minHeight: "100vh", background: "var(--color-background-tertiary)" }}>
      <Sidebar active={view} onNav={setView} />
      <main style={{ flex: 1, padding: "24px 32px", overflowY: "auto", maxHeight: "100vh" }}>
        {views[view]}
      </main>
    </div>
  );
}
