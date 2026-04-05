import React from "react";
import {
  Bot,
  GitBranch,
  CheckCircle2,
  TrendingUp,
  Activity,
  Code2,
  FileText,
  Network,
  TestTube,
  GitPullRequest,
  Rocket,
} from "lucide-react";
import MetricCard from "../components/shared/MetricCard.js";
import StatusPill from "../components/shared/StatusPill.js";
import AgentIcon from "../components/shared/AgentIcon.js";
import { useDashboardStats, useAgentHealth, useDashboardActivity } from "../hooks/useDashboard.js";
import { formatRelativeTime, formatDuration } from "../lib/utils.js";
import { DASHBOARD_STATS, AGENT_HEALTH, RUNNING_EXECUTIONS } from "../lib/mockData.js";

export default function Dashboard() {
  const { data: stats = DASHBOARD_STATS } = useDashboardStats();
  const { data: agentHealth = AGENT_HEALTH } = useAgentHealth();
  const { data: running = RUNNING_EXECUTIONS } = useDashboardActivity();

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 20,
            fontWeight: 600,
            color: "#18181B",
            letterSpacing: "-0.02em",
          }}
        >
          Dashboard
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#71717A" }}>
          Live overview of your AI delivery pipeline
        </p>
      </div>

      {/* Metric cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <MetricCard
          label="Active agents"
          value={`${stats.activeAgents}/${stats.totalAgents}`}
          sub="1 idle"
          color="#7F77DD"
          icon={<Bot size={14} />}
        />
        <MetricCard
          label="Flows running"
          value={stats.runningFlows}
          sub="2 queued"
          color="#378ADD"
          icon={<GitBranch size={14} />}
        />
        <MetricCard
          label="Tasks today"
          value={stats.tasksToday}
          sub="+12 vs yesterday"
          color="#18181B"
          icon={<CheckCircle2 size={14} />}
        />
        <MetricCard
          label="Avg success rate"
          value={`${stats.avgSuccessRate}%`}
          sub="Last 7 days"
          color="#1D9E75"
          icon={<TrendingUp size={14} />}
        />
      </div>

      {/* Two-column grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
        }}
      >
        {/* Running executions */}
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
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <span
              style={{ fontSize: 13, fontWeight: 600, color: "#18181B" }}
            >
              Running executions
            </span>
            <span
              style={{
                fontSize: 11,
                color: "#fff",
                background: "#378ADD",
                borderRadius: 9999,
                padding: "1px 8px",
                fontWeight: 500,
              }}
            >
              {running.length} active
            </span>
          </div>

          {running.length === 0 ? (
            <p style={{ fontSize: 13, color: "#A1A1AA", textAlign: "center", padding: "24px 0" }}>
              No active executions
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {running.map((exec: typeof RUNNING_EXECUTIONS[0]) => (
                <div
                  key={exec.id}
                  style={{
                    background: "#F9FAFB",
                    border: "0.5px solid #E4E4E7",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#7F77DD",
                          fontFamily: "monospace",
                        }}
                      >
                        {exec.ticketRef}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: "#71717A",
                          marginLeft: 6,
                        }}
                      >
                        {exec.flowName}
                      </span>
                    </div>
                    <span
                      style={{ fontSize: 11, color: "#71717A" }}
                    >
                      {formatDuration(exec.duration)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 8,
                    }}
                  >
                    <Activity size={11} color="#378ADD" />
                    <span style={{ fontSize: 12, color: "#378ADD" }}>
                      {exec.currentAgent}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div
                    style={{
                      background: "#E4E4E7",
                      borderRadius: 9999,
                      height: 5,
                      overflow: "hidden",
                      marginBottom: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${exec.progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #7F77DD, #378ADD)",
                        borderRadius: 9999,
                        transition: "width 0.5s ease",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 10,
                      color: "#A1A1AA",
                    }}
                  >
                    <span>Step {exec.completedSteps}/{exec.totalSteps}</span>
                    <span>{exec.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Agent health */}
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
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <span
              style={{ fontSize: 13, fontWeight: 600, color: "#18181B" }}
            >
              Agent health
            </span>
            <span style={{ fontSize: 11, color: "#71717A" }}>
              Last 24h
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {agentHealth.map(
              (agent: typeof AGENT_HEALTH[0]) => (
                <div
                  key={agent.slug}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "7px 8px",
                    borderRadius: 6,
                    cursor: "default",
                  }}
                >
                  {/* Status dot */}
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background:
                        agent.status === "active"
                          ? "#16A34A"
                          : agent.status === "running"
                          ? "#2563EB"
                          : agent.status === "idle"
                          ? "#9CA3AF"
                          : "#DC2626",
                      flexShrink: 0,
                    }}
                  />
                  <AgentIcon name={agent.icon} color={agent.color} size={13} bgOpacity={0.1} />
                  <span
                    style={{
                      flex: 1,
                      fontSize: 12,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    {agent.name}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color:
                        agent.successRate >= 95
                          ? "#1D9E75"
                          : agent.successRate >= 85
                          ? "#BA7517"
                          : "#DC2626",
                      minWidth: 42,
                      textAlign: "right",
                    }}
                  >
                    {agent.successRate}%
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "#A1A1AA",
                      minWidth: 60,
                      textAlign: "right",
                    }}
                  >
                    {formatRelativeTime(agent.lastRun)}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
