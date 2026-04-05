import React, { useState } from "react";
import { Square, FileText, RefreshCw, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/shared/PageHeader.js";
import StatusPill from "../components/shared/StatusPill.js";
import { useExecutions, useCancelExecution, useRetryExecution } from "../hooks/useExecutions.js";
import { EXECUTIONS } from "../lib/mockData.js";
import { formatRelativeTime, formatDuration } from "../lib/utils.js";
import { toast } from "sonner";

const STATUS_FILTERS = ["All", "running", "completed", "failed"];

export default function Executions() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("All");
  const { data: executions = EXECUTIONS } = useExecutions();
  const cancelMutation = useCancelExecution();
  const retryMutation = useRetryExecution();

  const filtered = (executions as typeof EXECUTIONS).filter((e) => {
    if (statusFilter === "All") return true;
    return e.status === statusFilter;
  });

  return (
    <div>
      <PageHeader
        title="Executions"
        description="Monitor all active and historical flow executions"
      />

      {/* Filter tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 16,
          background: "#F3F4F6",
          borderRadius: 8,
          padding: 4,
          width: "fit-content",
        }}
      >
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            style={{
              padding: "5px 14px",
              borderRadius: 5,
              border: "none",
              background: statusFilter === s ? "#fff" : "transparent",
              color: statusFilter === s ? "#18181B" : "#6B7280",
              fontSize: 12,
              fontWeight: statusFilter === s ? 500 : 400,
              cursor: "pointer",
              boxShadow: statusFilter === s ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.1s",
              textTransform: s === "All" ? "none" : "capitalize",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #E4E4E7",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {/* Table header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr 90px 100px 70px 120px 90px",
            gap: 0,
            padding: "9px 16px",
            background: "#F9FAFB",
            borderBottom: "0.5px solid #E4E4E7",
          }}
        >
          {["Ticket / Flow", "Current agent", "Status", "Started", "Duration", "Progress", "Actions"].map(
            (col) => (
              <span
                key={col}
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#6B7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {col}
              </span>
            )
          )}
        </div>

        {/* Table rows */}
        {filtered.map((exec, i) => (
          <div
            key={exec.id}
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 1fr 90px 100px 70px 120px 90px",
              gap: 0,
              padding: "11px 16px",
              borderBottom:
                i < filtered.length - 1 ? "0.5px solid #F3F4F6" : "none",
              alignItems: "center",
              cursor: "pointer",
              transition: "background 0.1s",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLDivElement).style.background = "#FAFAFA")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLDivElement).style.background = "transparent")
            }
          >
            {/* Ticket / Flow */}
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#7F77DD",
                  fontFamily: "monospace",
                  letterSpacing: "-0.01em",
                }}
              >
                {exec.ticketRef}
              </div>
              <div style={{ fontSize: 11, color: "#71717A" }}>
                {exec.flowName}
              </div>
            </div>

            {/* Current agent */}
            <span style={{ fontSize: 12, color: "#374151" }}>
              {exec.currentAgent}
            </span>

            {/* Status */}
            <StatusPill status={exec.status} />

            {/* Started */}
            <span style={{ fontSize: 11, color: "#71717A" }}>
              {formatRelativeTime(exec.startedAt)}
            </span>

            {/* Duration */}
            <span style={{ fontSize: 11, color: "#71717A" }}>
              {formatDuration(exec.duration)}
            </span>

            {/* Progress */}
            <div>
              <div
                style={{
                  background: "#F3F4F6",
                  borderRadius: 9999,
                  height: 4,
                  marginBottom: 3,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${exec.progress}%`,
                    height: "100%",
                    background:
                      exec.status === "failed"
                        ? "#DC2626"
                        : exec.status === "completed"
                        ? "#1D9E75"
                        : "linear-gradient(90deg, #7F77DD, #378ADD)",
                    borderRadius: 9999,
                  }}
                />
              </div>
              <span style={{ fontSize: 10, color: "#A1A1AA" }}>
                {exec.completedSteps}/{exec.totalSteps} steps
              </span>
            </div>

            {/* Actions */}
            <div
              style={{ display: "flex", gap: 4 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => navigate(`/executions/${exec.id}`)}
                title="View logs"
                style={{
                  width: 26,
                  height: 26,
                  border: "0.5px solid #E4E4E7",
                  borderRadius: 5,
                  background: "#F9FAFB",
                  color: "#6B7280",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileText size={11} />
              </button>
              {exec.status === "running" && (
                <button
                  onClick={() => {
                    cancelMutation.mutate(exec.id);
                    toast.info(`Stopping ${exec.ticketRef}...`);
                  }}
                  title="Stop execution"
                  style={{
                    width: 26,
                    height: 26,
                    border: "0.5px solid #FECACA",
                    borderRadius: 5,
                    background: "#FEF2F2",
                    color: "#DC2626",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Square size={11} />
                </button>
              )}
              {exec.status === "failed" && (
                <button
                  onClick={() => {
                    retryMutation.mutate(exec.id);
                    toast.success(`Retrying ${exec.ticketRef}...`);
                  }}
                  title="Retry"
                  style={{
                    width: 26,
                    height: 26,
                    border: "0.5px solid #BBF7D0",
                    borderRadius: 5,
                    background: "#F0FDF4",
                    color: "#16A34A",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <RefreshCw size={11} />
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "48px 0",
              color: "#A1A1AA",
              fontSize: 13,
            }}
          >
            No executions found
          </div>
        )}
      </div>
    </div>
  );
}
