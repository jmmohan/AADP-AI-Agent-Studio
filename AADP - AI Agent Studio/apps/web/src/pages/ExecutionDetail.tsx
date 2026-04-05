import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Zap,
  DollarSign,
  ChevronDown,
  Terminal,
} from "lucide-react";
import StatusPill from "../components/shared/StatusPill.js";
import AgentIcon from "../components/shared/AgentIcon.js";
import { useExecution } from "../hooks/useExecutions.js";
import { EXECUTIONS, FLOWS } from "../lib/mockData.js";
import { formatDuration, formatRelativeTime } from "../lib/utils.js";

const MOCK_LOGS = [
  { time: "14:02:31", level: "info", agent: "PO Agent", msg: "Started decomposing PLAT-1247 requirements" },
  { time: "14:03:12", level: "info", agent: "PO Agent", msg: "Generated 8 user stories, 3 epics" },
  { time: "14:03:13", level: "success", agent: "PO Agent", msg: "Jira MCP: Created PLAT-1247-1 through PLAT-1247-8" },
  { time: "14:04:01", level: "info", agent: "Arch Agent", msg: "Analyzing requirements for architecture design" },
  { time: "14:05:44", level: "info", agent: "Arch Agent", msg: "Generated ADR-042: Event-driven auth pattern" },
  { time: "14:06:02", level: "success", agent: "Arch Agent", msg: "Confluence MCP: Published architecture doc" },
  { time: "14:06:03", level: "info", agent: "Code Agent", msg: "Starting code generation for auth module" },
  { time: "14:08:17", level: "info", agent: "Code Agent", msg: "Generated jwt.service.ts (342 lines)" },
  { time: "14:09:55", level: "info", agent: "Code Agent", msg: "Generated rbac.middleware.ts (189 lines)" },
  { time: "14:11:04", level: "warn", agent: "Code Agent", msg: "GitHub MCP: Rate limit approaching (80%)" },
  { time: "14:12:33", level: "success", agent: "Code Agent", msg: "GitHub MCP: Pushed to feature/PLAT-1247-auth" },
  { time: "14:14:58", level: "info", agent: "Code Agent", msg: "Running code generation for test suite..." },
];

const LOG_COLORS: Record<string, string> = {
  info: "#A1A1AA",
  success: "#1D9E75",
  warn: "#BA7517",
  error: "#DC2626",
};

export default function ExecutionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const [logFilter, setLogFilter] = useState("all");

  const { data: execution = EXECUTIONS.find((e) => e.id === id) ?? EXECUTIONS[0] } =
    useExecution(id ?? "");

  const flow = FLOWS.find((f) => f.slug === (execution as typeof EXECUTIONS[0]).flowSlug) ?? FLOWS[0];

  const filteredLogs = MOCK_LOGS.filter(
    (l) => logFilter === "all" || l.level === logFilter
  );

  return (
    <div>
      {/* Back button */}
      <button
        onClick={() => navigate("/executions")}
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
        Back to executions
      </button>

      {/* Header */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #E4E4E7",
          borderRadius: 10,
          padding: "18px 20px",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#7F77DD",
                  fontFamily: "monospace",
                }}
              >
                {(execution as typeof EXECUTIONS[0]).ticketRef}
              </span>
              <span style={{ fontSize: 15, fontWeight: 600, color: "#18181B" }}>
                &mdash; {(execution as typeof EXECUTIONS[0]).flowName}
              </span>
              <StatusPill status={(execution as typeof EXECUTIONS[0]).status} />
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "#71717A" }}>
              Started {formatRelativeTime((execution as typeof EXECUTIONS[0]).startedAt)}
            </p>
          </div>

          {/* Meta badges */}
          <div style={{ display: "flex", gap: 10 }}>
            {[
              {
                icon: <Clock size={12} />,
                label: formatDuration((execution as typeof EXECUTIONS[0]).duration),
                color: "#374151",
              },
              {
                icon: <Zap size={12} color="#BA7517" />,
                label: `${((execution as typeof EXECUTIONS[0]).tokensUsed / 1000).toFixed(1)}k tokens`,
                color: "#BA7517",
              },
              {
                icon: <DollarSign size={12} color="#1D9E75" />,
                label: `$${(execution as typeof EXECUTIONS[0]).cost.toFixed(2)}`,
                color: "#1D9E75",
              },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  background: "#F9FAFB",
                  border: "0.5px solid #E4E4E7",
                  borderRadius: 6,
                  padding: "5px 10px",
                  fontSize: 12,
                  color: item.color,
                  fontWeight: 500,
                }}
              >
                {item.icon}
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pipeline */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #E4E4E7",
          borderRadius: 10,
          padding: "16px 20px",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#374151",
            marginBottom: 14,
          }}
        >
          Execution pipeline
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", overflowX: "auto", gap: 0 }}>
          {flow.stages.map((stage, i) => {
            const exec = execution as typeof EXECUTIONS[0];
            const isSelected = selectedStage === i;

            return (
              <React.Fragment key={stage.id}>
                <div
                  onClick={() => setSelectedStage(isSelected ? null : i)}
                  style={{
                    width: 96,
                    background: isSelected
                      ? "#F5F3FF"
                      : stage.status === "completed"
                      ? "#F0FDF4"
                      : stage.status === "running"
                      ? "#EFF6FF"
                      : "#F9FAFB",
                    border: isSelected
                      ? "1px solid #C4B5FD"
                      : stage.status === "completed"
                      ? "0.5px solid #86EFAC"
                      : stage.status === "running"
                      ? "1px solid #93C5FD"
                      : "0.5px solid #E4E4E7",
                    borderRadius: 8,
                    padding: "10px 8px",
                    textAlign: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 5 }}>
                    <AgentIcon name={stage.icon} color={stage.color} size={14} />
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color:
                        stage.status === "completed"
                          ? "#166534"
                          : stage.status === "running"
                          ? "#1E40AF"
                          : "#6B7280",
                      marginBottom: 3,
                    }}
                  >
                    {stage.agentName.replace(" Agent", "")}
                  </div>
                  <span
                    style={{
                      fontSize: 9,
                      color:
                        stage.status === "completed"
                          ? "#16A34A"
                          : stage.status === "running"
                          ? "#2563EB"
                          : "#9CA3AF",
                      textTransform: "capitalize",
                      fontWeight: 500,
                    }}
                  >
                    {stage.status}
                  </span>
                </div>
                {i < flow.stages.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      minWidth: 16,
                      height: 2,
                      background:
                        stage.status === "completed" ? "#86EFAC" : "#E4E4E7",
                      alignSelf: "center",
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Stage detail */}
        {selectedStage !== null && (
          <div
            style={{
              marginTop: 14,
              background: "#F9FAFB",
              border: "0.5px solid #E4E4E7",
              borderRadius: 8,
              padding: "12px 14px",
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#18181B",
                marginBottom: 6,
              }}
            >
              {flow.stages[selectedStage].agentName} — Stage details
            </div>
            <div style={{ fontSize: 12, color: "#71717A" }}>
              Status: {flow.stages[selectedStage].status} &nbsp;&middot;&nbsp;
              Duration: {selectedStage < 2 ? "~2 min" : "In progress"} &nbsp;&middot;&nbsp;
              Tokens: {selectedStage < 2 ? "~12k" : "—"}
            </div>
          </div>
        )}
      </div>

      {/* Log viewer */}
      <div
        style={{
          background: "#18181B",
          border: "0.5px solid #27272A",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {/* Log header */}
        <div
          style={{
            padding: "10px 16px",
            borderBottom: "0.5px solid #27272A",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Terminal size={13} color="#71717A" />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#A1A1AA" }}>
              Execution logs
            </span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {["all", "info", "warn", "error"].map((f) => (
              <button
                key={f}
                onClick={() => setLogFilter(f)}
                style={{
                  padding: "3px 9px",
                  borderRadius: 4,
                  border: "none",
                  background: logFilter === f ? "#27272A" : "transparent",
                  color: logFilter === f ? "#FAFAFA" : "#71717A",
                  fontSize: 10,
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Log lines */}
        <div
          style={{
            padding: "10px 16px",
            maxHeight: 280,
            overflowY: "auto",
            fontFamily: "monospace",
          }}
        >
          {filteredLogs.map((log, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 10,
                marginBottom: 3,
                fontSize: 11,
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: "#52525B", flexShrink: 0 }}>{log.time}</span>
              <span
                style={{
                  color:
                    log.level === "success"
                      ? "#1D9E75"
                      : log.level === "warn"
                      ? "#BA7517"
                      : log.level === "error"
                      ? "#DC2626"
                      : "#52525B",
                  flexShrink: 0,
                  minWidth: 48,
                }}
              >
                [{log.level.toUpperCase()}]
              </span>
              <span style={{ color: "#7F77DD", flexShrink: 0 }}>
                {log.agent}:
              </span>
              <span style={{ color: "#D4D4D8" }}>{log.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
