import React, { useState } from "react";
import { Play, Square, Edit3, Copy, ChevronRight } from "lucide-react";
import PageHeader from "../components/shared/PageHeader.js";
import StatusPill from "../components/shared/StatusPill.js";
import AgentIcon from "../components/shared/AgentIcon.js";
import { useFlows } from "../hooks/useFlows.js";
import { FLOWS } from "../lib/mockData.js";
import { toast } from "sonner";

type Flow = typeof FLOWS[0];
type Stage = Flow["stages"][0];

function PipelineStage({ stage, isLast }: { stage: Stage; isLast: boolean }) {
  const isDone = stage.status === "completed";
  const isRunning = stage.status === "running";

  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        {/* Stage card */}
        <div
          style={{
            width: 90,
            background: isDone
              ? "#F0FDF4"
              : isRunning
              ? "#EFF6FF"
              : "#F9FAFB",
            border: isDone
              ? "0.5px solid #86EFAC"
              : isRunning
              ? "1px solid #93C5FD"
              : "0.5px solid #E4E4E7",
            borderRadius: 8,
            padding: "10px 8px",
            textAlign: "center",
            position: "relative",
            boxShadow: isRunning
              ? "0 0 0 3px rgba(59, 130, 246, 0.15)"
              : "none",
          }}
        >
          {/* Running pulse */}
          {isRunning && (
            <div
              style={{
                position: "absolute",
                top: -3,
                right: -3,
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#2563EB",
                animation: "pulse 1.5s infinite",
              }}
            />
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: 5,
            }}
          >
            <AgentIcon name={stage.icon} color={stage.color} size={14} />
          </div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: isDone ? "#166534" : isRunning ? "#1E40AF" : "#374151",
              lineHeight: 1.2,
              marginBottom: 3,
            }}
          >
            {stage.agentName.replace(" Agent", "")}
          </div>
          <span
            style={{
              fontSize: 9,
              color: isDone
                ? "#16A34A"
                : isRunning
                ? "#2563EB"
                : "#9CA3AF",
              fontWeight: 500,
              textTransform: "capitalize",
            }}
          >
            {stage.status}
          </span>
        </div>
      </div>

      {/* Connector line */}
      {!isLast && (
        <div
          style={{
            width: 24,
            height: 2,
            background: isDone ? "#86EFAC" : "#E4E4E7",
            flexShrink: 0,
          }}
        />
      )}
    </div>
  );
}

function FlowPanel({ flow }: { flow: Flow }) {
  const [isRunning, setIsRunning] = useState(flow.status === "running");

  const handleRun = () => {
    setIsRunning(true);
    toast.success(`Executing ${flow.name}...`);
    setTimeout(() => setIsRunning(false), 5000);
  };

  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #E4E4E7",
        borderRadius: 10,
        padding: "20px",
        marginBottom: 12,
      }}
    >
      {/* Flow header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 3,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#18181B",
                letterSpacing: "-0.02em",
              }}
            >
              {flow.name}
            </span>
            <StatusPill status={flow.status} />
            <span
              style={{
                fontSize: 10,
                background: "#F3F4F6",
                color: "#374151",
                padding: "2px 8px",
                borderRadius: 4,
                border: "0.5px solid #E4E4E7",
              }}
            >
              {flow.trigger}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "#71717A" }}>
            {flow.description}
          </p>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button
            onClick={isRunning ? () => { setIsRunning(false); toast.info("Execution stopped"); } : handleRun}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 12px",
              background: isRunning ? "#FEF2F2" : "#1D9E75",
              color: isRunning ? "#DC2626" : "#fff",
              border: isRunning ? "0.5px solid #FECACA" : "none",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {isRunning ? <Square size={11} /> : <Play size={11} />}
            {isRunning ? "Stop" : "Run"}
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 10px",
              background: "#F3F4F6",
              color: "#374151",
              border: "0.5px solid #E4E4E7",
              borderRadius: 6,
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            <Edit3 size={11} />
            Edit
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 10px",
              background: "#F3F4F6",
              color: "#374151",
              border: "0.5px solid #E4E4E7",
              borderRadius: 6,
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            <Copy size={11} />
            Clone
          </button>
        </div>
      </div>

      {/* Progress bar if running */}
      {(isRunning || flow.progress > 0) && (
        <div style={{ marginBottom: 14 }}>
          <div
            style={{
              background: "#F3F4F6",
              borderRadius: 9999,
              height: 4,
              overflow: "hidden",
              marginBottom: 4,
            }}
          >
            <div
              style={{
                width: `${flow.progress}%`,
                height: "100%",
                background: "linear-gradient(90deg, #7F77DD, #378ADD)",
                borderRadius: 9999,
              }}
            />
          </div>
          <span style={{ fontSize: 10, color: "#A1A1AA" }}>
            {flow.progress}% complete
          </span>
        </div>
      )}

      {/* Pipeline stages label */}
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: "#A1A1AA",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: 12,
        }}
      >
        Pipeline stages
      </div>

      {/* Pipeline visualization */}
      <div style={{ display: "flex", alignItems: "center", overflowX: "auto", paddingBottom: 4 }}>
        {flow.stages.map((stage, i) => (
          <PipelineStage
            key={stage.id}
            stage={stage}
            isLast={i === flow.stages.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

export default function FlowDesigner() {
  const [activeTab, setActiveTab] = useState("full-sdlc");
  const { data: flows = FLOWS } = useFlows();

  const flowList = flows as Flow[];
  const activeFlow = flowList.find((f) => f.slug === activeTab) ?? flowList[0];

  return (
    <div>
      <PageHeader
        title="Flow designer"
        description="Build and orchestrate multi-agent delivery pipelines"
        action={{
          label: "New flow",
          onClick: () => toast.info("Flow builder coming soon"),
          color: "#1D9E75",
        }}
      />

      {/* Tab bar */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 16,
          borderBottom: "0.5px solid #E4E4E7",
          paddingBottom: 1,
        }}
      >
        {flowList.map((flow) => (
          <button
            key={flow.slug}
            onClick={() => setActiveTab(flow.slug)}
            style={{
              padding: "7px 14px",
              background: "none",
              border: "none",
              borderBottom:
                activeTab === flow.slug
                  ? "2px solid #7F77DD"
                  : "2px solid transparent",
              color: activeTab === flow.slug ? "#7F77DD" : "#71717A",
              fontSize: 12,
              fontWeight: activeTab === flow.slug ? 600 : 400,
              cursor: "pointer",
              marginBottom: -1,
              letterSpacing: "-0.01em",
              transition: "color 0.1s",
            }}
          >
            {flow.name}
          </button>
        ))}
      </div>

      {/* Active flow */}
      {activeFlow && <FlowPanel flow={activeFlow} />}

      {/* Style tag for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
