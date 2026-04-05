import React, { useState } from "react";
import {
  Layers,
  Github,
  BookOpen,
  Bell,
  MessageSquare,
  BarChart2,
  Settings,
  Wifi,
  Server,
  WifiOff,
  Trash2,
  GitBranch,
  Rocket,
  TestTube,
  Zap,
  Database,
  Shield,
  Cloud,
  Code2,
  Terminal,
  Activity,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader.js";
import StatusPill from "../components/shared/StatusPill.js";
import McpServerModal from "../components/shared/McpServerModal.js";
import { useMcpServers, useTestMcpServer, useDeleteMcpServer } from "../hooks/useMcpServers.js";
import { MCP_SERVERS } from "../lib/mockData.js";
import { toast } from "sonner";

const ICON_MAP: Record<string, LucideIcon> = {
  Layers, Github, BookOpen, Bell, MessageSquare, BarChart2, Server,
  GitBranch, Rocket, TestTube, Zap, Database, Shield, Cloud, Code2,
  Terminal, Activity, Settings,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type McpServer = Record<string, any>;

const AUTH_LABELS: Record<string, string> = {
  NONE: "No auth",
  API_KEY: "API Key",
  BEARER_TOKEN: "Bearer",
  OAUTH2: "OAuth 2.0",
};

function McpCard({
  server,
  onConfigure,
  onDelete,
}: {
  server: McpServer;
  onConfigure: () => void;
  onDelete: () => void;
}) {
  const testMutation = useTestMcpServer();
  const IconComponent = ICON_MAP[server.icon] ?? Server;
  const isConnected = server.status === "connected";

  const handleTest = () => {
    testMutation.mutate(server.id, {
      onSuccess: (result) => {
        if (result.connectionSuccess) {
          toast.success(`${server.name} responded in ${result.latencyMs}ms`);
        } else {
          toast.error(`${server.name}: ${result.error || "Connection failed"}`);
        }
      },
      onError: () => toast.error(`Test failed for ${server.name}`),
    });
  };

  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #E4E4E7",
        borderRadius: 10,
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Card header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: `${server.color ?? "#378ADD"}18`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconComponent size={17} color={server.color ?? "#378ADD"} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#18181B", marginBottom: 2 }}>
              {server.name}
            </div>
            <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <span
                style={{
                  fontSize: 10,
                  background: "#F3F4F6",
                  color: "#374151",
                  padding: "1px 6px",
                  borderRadius: 4,
                }}
              >
                {server.category}
              </span>
              {server.authType && server.authType !== "NONE" && (
                <span
                  style={{
                    fontSize: 10,
                    background: "#EDE9FE",
                    color: "#7F77DD",
                    padding: "1px 6px",
                    borderRadius: 4,
                  }}
                >
                  {AUTH_LABELS[server.authType] ?? server.authType}
                </span>
              )}
            </div>
          </div>
        </div>
        <StatusPill status={server.status} />
      </div>

      {/* URL */}
      <div
        style={{
          background: "#F9FAFB",
          border: "0.5px solid #E4E4E7",
          borderRadius: 6,
          padding: "6px 10px",
          fontFamily: "monospace",
          fontSize: 11,
          color: "#374151",
          wordBreak: "break-all",
        }}
      >
        {server.url}
      </div>

      {/* Description if present */}
      {server.description && (
        <div style={{ fontSize: 11, color: "#71717A", lineHeight: 1.4 }}>
          {server.description}
        </div>
      )}

      {/* Tools */}
      {server.tools?.length > 0 && (
        <div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: "#A1A1AA",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 5,
            }}
          >
            Available tools ({server.tools.length})
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {server.tools.map((tool: string) => (
              <span
                key={tool}
                style={{
                  fontSize: 10,
                  background: "#F0FDF4",
                  color: "#166534",
                  padding: "2px 7px",
                  borderRadius: 4,
                  border: "0.5px solid #BBF7D0",
                }}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={onConfigure}
          style={{
            flex: 1,
            padding: "7px",
            background: "#F3F4F6",
            color: "#374151",
            border: "0.5px solid #E4E4E7",
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 500,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
          }}
        >
          <Settings size={11} />
          Configure
        </button>
        <button
          onClick={handleTest}
          disabled={testMutation.isPending}
          style={{
            flex: 1,
            padding: "7px",
            background: isConnected ? "#F0FDF4" : "#FEF2F2",
            color: isConnected ? "#16A34A" : "#DC2626",
            border: isConnected ? "0.5px solid #BBF7D0" : "0.5px solid #FECACA",
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 500,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
          }}
        >
          {isConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
          {testMutation.isPending ? "Testing..." : "Test"}
        </button>
        <button
          onClick={onDelete}
          style={{
            padding: "7px 10px",
            background: "#fff",
            color: "#DC2626",
            border: "0.5px solid #FECACA",
            borderRadius: 6,
            fontSize: 11,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Trash2 size={11} />
        </button>
      </div>
    </div>
  );
}

export default function McpManager() {
  const { data: servers = MCP_SERVERS } = useMcpServers();
  const deleteMut = useDeleteMcpServer();

  const [modalOpen, setModalOpen] = useState(false);
  const [editServer, setEditServer] = useState<McpServer | null>(null);

  const connected = (servers as McpServer[]).filter((s) => s.status === "connected").length;

  const handleDelete = (server: McpServer) => {
    if (!confirm(`Delete "${server.name}"? This cannot be undone.`)) return;
    deleteMut.mutate(server.id, {
      onSuccess: () => toast.success(`${server.name} deleted`),
      onError: () => toast.error("Failed to delete server"),
    });
  };

  return (
    <div>
      <PageHeader
        title="MCP manager"
        description={`${connected}/${(servers as McpServer[]).length} servers connected`}
        action={{
          label: "Add MCP server",
          onClick: () => { setEditServer(null); setModalOpen(true); },
          color: "#378ADD",
        }}
      />

      {/* Server grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 14,
        }}
      >
        {(servers as McpServer[]).map((server) => (
          <McpCard
            key={server.id}
            server={server}
            onConfigure={() => { setEditServer(server); setModalOpen(true); }}
            onDelete={() => handleDelete(server)}
          />
        ))}
      </div>

      {/* Create/Edit modal */}
      {modalOpen && (
        <McpServerModal
          server={editServer}
          onClose={() => { setModalOpen(false); setEditServer(null); }}
        />
      )}
    </div>
  );
}
