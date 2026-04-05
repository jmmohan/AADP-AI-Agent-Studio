import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Settings, FileText, TestTube, Wrench, List, MessageSquareCode, ClipboardList } from "lucide-react";
import StatusPill from "../components/shared/StatusPill.js";
import AgentIcon from "../components/shared/AgentIcon.js";
import MetricCard from "../components/shared/MetricCard.js";
import PromptTemplateEditor from "../components/shared/PromptTemplateEditor.js";
import POWorkspacePanel from "../components/po/POWorkspacePanel.js";
import { useAgent, useAgentStats } from "../hooks/useAgents.js";
import { AGENTS, EXECUTIONS } from "../lib/mockData.js";
import { formatRelativeTime } from "../lib/utils.js";
import { toast } from "sonner";

const BASE_TABS = [
  { id: "overview", label: "Overview", icon: List },
  { id: "config", label: "Configuration", icon: Settings },
  { id: "prompts", label: "Prompts", icon: MessageSquareCode },
  { id: "tools", label: "MCP Tools", icon: Wrench },
  { id: "rules", label: "Rules", icon: FileText },
  { id: "logs", label: "Logs", icon: FileText },
];

// Agents with dedicated workspaces get an extra tab
const WORKSPACE_SLUGS = new Set(["product-owner"]);

function getTabs(slug: string) {
  if (WORKSPACE_SLUGS.has(slug)) {
    return [
      { id: "workspace", label: "Workspace", icon: ClipboardList },
      ...BASE_TABS,
    ];
  }
  return BASE_TABS;
}

const MOCK_LOGS = [
  { time: "14:02:31", level: "info", msg: "Started processing PLAT-1247" },
  { time: "14:03:12", level: "success", msg: "Successfully generated user stories" },
  { time: "14:06:03", level: "info", msg: "Processing PLAT-1246 requirements" },
  { time: "14:08:17", level: "info", msg: "Generated architecture document" },
  { time: "14:11:04", level: "warn", msg: "API rate limit approaching (80%)" },
  { time: "14:12:33", level: "success", msg: "Execution completed successfully" },
];

export default function AgentDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const tabs = getTabs(slug ?? "");
  const [activeTab, setActiveTab] = useState(WORKSPACE_SLUGS.has(slug ?? "") ? "workspace" : "overview");
  const [temperature, setTemperature] = useState<number | null>(null);

  const { data: agent = AGENTS.find((a) => a.slug === slug) ?? AGENTS[0] } = useAgent(slug ?? "");
  const { data: stats } = useAgentStats(slug ?? "");

  const agentData = agent as typeof AGENTS[0];
  const temp = temperature ?? agentData.temperature;

  const recentExecs = EXECUTIONS.filter((e) => e.currentAgent === agentData.name || e.currentAgent.includes(agentData.name.split(" ")[0])).slice(0, 3);

  return (
    <div>
      {/* Back */}
      <button
        onClick={() => navigate("/agents")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 13,
          color: "#71717A",
          padding: 0,
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={14} />
        Back to catalog
      </button>

      {/* Agent header */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #E4E4E7",
          borderRadius: 10,
          padding: "18px 20px",
          marginBottom: 16,
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
        }}
      >
        <AgentIcon name={agentData.icon} color={agentData.color} size={24} />
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: 18,
                fontWeight: 600,
                color: "#18181B",
                letterSpacing: "-0.02em",
              }}
            >
              {agentData.name}
            </h1>
            <StatusPill status={agentData.status} />
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "#71717A" }}>
            {agentData.description}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              fontFamily: "monospace",
              background: "#F3F4F6",
              color: "#374151",
              padding: "4px 10px",
              borderRadius: 6,
              border: "0.5px solid #E4E4E7",
            }}
          >
            {agentData.model}
          </span>
          <span
            style={{
              fontSize: 11,
              background: "#F3F4F6",
              color: "#374151",
              padding: "4px 10px",
              borderRadius: 6,
              border: "0.5px solid #E4E4E7",
            }}
          >
            {agentData.category}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 0,
          marginBottom: 16,
          borderBottom: "0.5px solid #E4E4E7",
        }}
      >
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              padding: "8px 16px",
              background: "none",
              border: "none",
              borderBottom:
                activeTab === id
                  ? "2px solid #7F77DD"
                  : "2px solid transparent",
              color: activeTab === id ? "#7F77DD" : "#71717A",
              fontSize: 13,
              fontWeight: activeTab === id ? 600 : 400,
              cursor: "pointer",
              marginBottom: -1,
              transition: "color 0.1s",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "workspace" && slug === "product-owner" && (
        <POWorkspacePanel />
      )}

      {activeTab === "overview" && (
        <div>
          {/* Metrics */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <MetricCard
              label="Success rate"
              value={`${agentData.successRate}%`}
              color="#1D9E75"
            />
            <MetricCard
              label="Total runs"
              value={stats?.totalRuns ?? 142}
              sub="All time"
            />
            <MetricCard
              label="Avg duration"
              value={`${stats?.avgDuration ?? 64}s`}
              sub="Per execution"
            />
            <MetricCard
              label="Tokens used"
              value={`${((stats?.tokensUsed ?? 284000) / 1000).toFixed(0)}k`}
              sub="This month"
              color="#7F77DD"
            />
          </div>

          {/* Recent executions */}
          <div
            style={{
              background: "#fff",
              border: "0.5px solid #E4E4E7",
              borderRadius: 10,
              padding: "16px 20px",
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#18181B",
                marginBottom: 12,
              }}
            >
              Recent executions
            </div>
            {recentExecs.length === 0 ? (
              <p style={{ fontSize: 12, color: "#A1A1AA" }}>No recent executions</p>
            ) : (
              recentExecs.map((exec) => (
                <div
                  key={exec.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "0.5px solid #F3F4F6",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#7F77DD",
                        fontFamily: "monospace",
                        marginRight: 8,
                      }}
                    >
                      {exec.ticketRef}
                    </span>
                    <span style={{ fontSize: 12, color: "#71717A" }}>
                      {exec.flowName}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <StatusPill status={exec.status} />
                    <span style={{ fontSize: 11, color: "#A1A1AA" }}>
                      {formatRelativeTime(exec.startedAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "config" && (
        <div
          style={{
            background: "#fff",
            border: "0.5px solid #E4E4E7",
            borderRadius: 10,
            padding: "20px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Model */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 6,
                }}
              >
                Model
              </label>
              <select
                defaultValue={agentData.model}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "0.5px solid #E4E4E7",
                  borderRadius: 6,
                  fontSize: 13,
                  color: "#18181B",
                  background: "#FAFAFA",
                  outline: "none",
                  fontFamily: "monospace",
                }}
              >
                <option value="claude-opus-4">claude-opus-4</option>
                <option value="claude-sonnet-4-5">claude-sonnet-4-5</option>
                <option value="claude-haiku-3-5">claude-haiku-3-5</option>
              </select>
            </div>

            {/* Temperature */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#374151",
                  }}
                >
                  Temperature
                </label>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#7F77DD",
                    fontFamily: "monospace",
                  }}
                >
                  {temp.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={temp}
                onChange={(e) => setTemperature(parseFloat((e.target as HTMLInputElement).value))}
                style={{ width: "100%", accentColor: "#7F77DD" }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 10,
                  color: "#A1A1AA",
                  marginTop: 3,
                }}
              >
                <span>0.0 — Deterministic</span>
                <span>1.0 — Creative</span>
              </div>
            </div>

            {/* System prompt */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 6,
                }}
              >
                System prompt
              </label>
              <textarea
                defaultValue={agentData.systemPrompt}
                rows={6}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "0.5px solid #E4E4E7",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "#374151",
                  background: "#FAFAFA",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "inherit",
                  lineHeight: 1.55,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <button
              onClick={() => toast.success("Configuration saved")}
              style={{
                alignSelf: "flex-start",
                padding: "8px 18px",
                background: "#7F77DD",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Save configuration
            </button>
          </div>
        </div>
      )}

      {activeTab === "prompts" && agent && (
        <div
          style={{
            background: "#fff",
            border: "0.5px solid #E4E4E7",
            borderRadius: 10,
            padding: "20px 24px",
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: "#18181B" }}>
              Prompt templates
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: "#71717A" }}>
              Named prompt templates with {"{{variable}}"} placeholders. Used during AI generation workflows.
            </p>
          </div>
          <PromptTemplateEditor agentId={agent.id} />
        </div>
      )}

      {activeTab === "tools" && (
        <div
          style={{
            background: "#fff",
            border: "0.5px solid #E4E4E7",
            borderRadius: 10,
            padding: "20px",
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: "#71717A",
              marginBottom: 14,
            }}
          >
            MCP tools available to this agent
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {agentData.tools.map((tool) => (
              <div
                key={tool}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  background: "#F9FAFB",
                  border: "0.5px solid #E4E4E7",
                  borderRadius: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "#16A34A",
                    }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#18181B" }}>
                    {tool}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 10,
                    background: "#DCFCE7",
                    color: "#166534",
                    padding: "2px 7px",
                    borderRadius: 4,
                  }}
                >
                  connected
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "rules" && (
        <div
          style={{
            background: "#fff",
            border: "0.5px solid #E4E4E7",
            borderRadius: 10,
            padding: "20px",
          }}
        >
          <p style={{ margin: "0 0 12px", fontSize: 12, color: "#71717A" }}>
            Custom rules applied to this agent. Manage all rules from the{" "}
            <a href="/rules" style={{ color: "#7F77DD" }}>
              Custom rules
            </a>{" "}
            page.
          </p>
          <div style={{ fontSize: 12, color: "#A1A1AA", fontStyle: "italic" }}>
            See Custom Rules page for agent-scoped and global rules.
          </div>
        </div>
      )}

      {activeTab === "logs" && (
        <div
          style={{
            background: "#18181B",
            border: "0.5px solid #27272A",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "10px 16px",
              borderBottom: "0.5px solid #27272A",
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: "#A1A1AA" }}>
              Recent logs — {agentData.name}
            </span>
          </div>
          <div
            style={{
              padding: "10px 16px",
              fontFamily: "monospace",
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            {MOCK_LOGS.map((log, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 10,
                  marginBottom: 4,
                  fontSize: 11,
                  lineHeight: 1.5,
                }}
              >
                <span style={{ color: "#52525B" }}>{log.time}</span>
                <span
                  style={{
                    color:
                      log.level === "success"
                        ? "#1D9E75"
                        : log.level === "warn"
                        ? "#BA7517"
                        : "#52525B",
                    minWidth: 56,
                  }}
                >
                  [{log.level.toUpperCase()}]
                </span>
                <span style={{ color: "#D4D4D8" }}>{log.msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
