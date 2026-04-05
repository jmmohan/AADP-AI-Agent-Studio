import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Settings, FileText, ChevronRight } from "lucide-react";
import PageHeader from "../components/shared/PageHeader.js";
import StatusPill from "../components/shared/StatusPill.js";
import AgentIcon from "../components/shared/AgentIcon.js";
import { useAgents } from "../hooks/useAgents.js";
import { formatRelativeTime } from "../lib/utils.js";
import { AGENTS } from "../lib/mockData.js";

const CATEGORIES = ["All", "Planning", "Design", "Development", "Quality", "Operations"];

type Agent = typeof AGENTS[0];

function AgentCard({
  agent,
  selected,
  onClick,
}: {
  agent: Agent;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: selected ? "#F5F3FF" : "#fff",
        border: selected ? "1px solid #C4B5FD" : "0.5px solid #E4E4E7",
        borderRadius: 10,
        padding: "16px",
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
        <AgentIcon name={agent.icon} color={agent.color} size={18} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
              marginBottom: 3,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#18181B",
                letterSpacing: "-0.01em",
              }}
            >
              {agent.name}
            </span>
            <StatusPill status={agent.status} />
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 11,
              color: "#71717A",
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {agent.description}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span
          style={{
            fontSize: 10,
            background: "#F3F4F6",
            color: "#374151",
            padding: "2px 7px",
            borderRadius: 4,
            fontFamily: "monospace",
          }}
        >
          {agent.model}
        </span>
        {agent.tools.slice(0, 2).map((tool) => (
          <span
            key={tool}
            style={{
              fontSize: 10,
              background: "#EFF6FF",
              color: "#1D4ED8",
              padding: "2px 7px",
              borderRadius: 4,
            }}
          >
            {tool}
          </span>
        ))}
        {agent.tools.length > 2 && (
          <span style={{ fontSize: 10, color: "#A1A1AA" }}>
            +{agent.tools.length - 2}
          </span>
        )}
      </div>
    </div>
  );
}

function AgentDetailPanel({
  agent,
  onClose,
  onNavigate,
}: {
  agent: Agent;
  onClose: () => void;
  onNavigate: (path: string) => void;
}) {
  return (
    <div
      style={{
        width: 340,
        minWidth: 340,
        background: "#fff",
        border: "0.5px solid #E4E4E7",
        borderRadius: 10,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 16px 14px",
          borderBottom: "0.5px solid #E4E4E7",
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <AgentIcon name={agent.icon} color={agent.color} size={22} />
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#18181B",
              marginBottom: 3,
            }}
          >
            {agent.name}
          </div>
          <StatusPill status={agent.status} />
        </div>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 4,
            color: "#A1A1AA",
            display: "flex",
          }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: "14px 16px", overflowY: "auto", flex: 1 }}>
        {/* Description */}
        <p style={{ fontSize: 12, color: "#71717A", marginTop: 0, marginBottom: 14, lineHeight: 1.5 }}>
          {agent.description}
        </p>

        {/* Stats table */}
        <div
          style={{
            background: "#F9FAFB",
            border: "0.5px solid #E4E4E7",
            borderRadius: 8,
            marginBottom: 14,
          }}
        >
          {[
            { label: "Model", value: agent.model, mono: true },
            { label: "Category", value: agent.category },
            {
              label: "Success rate",
              value: `${agent.successRate}%`,
              color: agent.successRate >= 95 ? "#1D9E75" : "#BA7517",
            },
            { label: "Last run", value: formatRelativeTime(agent.lastRun) },
          ].map((row, i, arr) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 12px",
                borderBottom:
                  i < arr.length - 1 ? "0.5px solid #E4E4E7" : "none",
              }}
            >
              <span style={{ fontSize: 11, color: "#71717A" }}>
                {row.label}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: row.color ?? "#18181B",
                  fontFamily: row.mono ? "monospace" : "inherit",
                }}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {/* MCP tools */}
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#374151",
              marginBottom: 6,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            MCP tools
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {agent.tools.map((tool) => (
              <div
                key={tool}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  fontSize: 12,
                  color: "#374151",
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#16A34A",
                    flexShrink: 0,
                  }}
                />
                {tool}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => onNavigate(`/agents/${agent.slug}`)}
            style={{
              flex: 1,
              padding: "8px",
              background: "#7F77DD",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
            }}
          >
            <Settings size={12} />
            Configure
          </button>
          <button
            onClick={() => onNavigate(`/agents/${agent.slug}`)}
            style={{
              flex: 1,
              padding: "8px",
              background: "#F3F4F6",
              color: "#374151",
              border: "0.5px solid #E4E4E7",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
            }}
          >
            <FileText size={12} />
            View logs
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AgentCatalog() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const { data: agents = AGENTS } = useAgents();

  const filtered = (agents as Agent[]).filter((a) => {
    const matchCat = selectedCategory === "All" || a.category === selectedCategory;
    const matchSearch =
      !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      <PageHeader
        title="Agent catalog"
        description="Configure and manage your AI agents"
        action={{
          label: "Create custom agent",
          onClick: () => {},
          color: "#7F77DD",
        }}
      />

      {/* Filter bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: "5px 12px",
              borderRadius: 6,
              border:
                selectedCategory === cat
                  ? "1px solid #7F77DD"
                  : "0.5px solid #E4E4E7",
              background: selectedCategory === cat ? "#F5F3FF" : "#fff",
              color: selectedCategory === cat ? "#7F77DD" : "#374151",
              fontSize: 12,
              fontWeight: selectedCategory === cat ? 500 : 400,
              cursor: "pointer",
            }}
          >
            {cat}
          </button>
        ))}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch((e.target as HTMLInputElement).value)}
          placeholder="Search agents..."
          style={{
            marginLeft: "auto",
            padding: "6px 12px",
            border: "0.5px solid #E4E4E7",
            borderRadius: 6,
            fontSize: 12,
            color: "#18181B",
            background: "#fff",
            outline: "none",
            width: 180,
          }}
        />
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        {/* Grid */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: selectedAgent
              ? "1fr"
              : "repeat(2, 1fr)",
            gap: 12,
            minWidth: 0,
          }}
        >
          {filtered.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              selected={selectedAgent?.id === agent.id}
              onClick={() =>
                setSelectedAgent(
                  selectedAgent?.id === agent.id ? null : agent
                )
              }
            />
          ))}
          {filtered.length === 0 && (
            <div
              style={{
                gridColumn: "1/-1",
                textAlign: "center",
                padding: "48px 0",
                color: "#A1A1AA",
                fontSize: 13,
              }}
            >
              No agents match your filters
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedAgent && (
          <AgentDetailPanel
            agent={selectedAgent}
            onClose={() => setSelectedAgent(null)}
            onNavigate={(path) => navigate(path)}
          />
        )}
      </div>
    </div>
  );
}
