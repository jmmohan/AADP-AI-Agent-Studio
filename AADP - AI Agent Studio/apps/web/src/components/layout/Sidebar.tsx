import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  GitBranch,
  MessageSquare,
  Play,
  Server,
  FileText,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { path: "/agents", label: "Agent catalog", icon: Bot },
  { path: "/flows", label: "Flow designer", icon: GitBranch },
  { path: "/chat", label: "Agentic chat", icon: MessageSquare },
  { path: "/executions", label: "Executions", icon: Play },
  { path: "/mcp", label: "MCP manager", icon: Server },
  { path: "/rules", label: "Custom rules", icon: FileText },
];

export default function Sidebar() {
  return (
    <div
      style={{
        width: 220,
        minWidth: 220,
        height: "100vh",
        background: "#18181B",
        display: "flex",
        flexDirection: "column",
        borderRight: "0.5px solid #27272A",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 40,
        overflowY: "auto",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "20px 16px 16px",
          borderBottom: "0.5px solid #27272A",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* Logo mark */}
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "linear-gradient(135deg, #7F77DD 0%, #378ADD 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            fontSize: 15,
            fontWeight: 700,
            color: "#fff",
            letterSpacing: "-0.03em",
          }}
        >
          A
        </div>
        <div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#FAFAFA",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
            }}
          >
            AADP
          </div>
          <div
            style={{
              fontSize: 10,
              color: "#71717A",
              lineHeight: 1.2,
              letterSpacing: "0.02em",
            }}
          >
            Agent Studio
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "8px 8px" }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 10px",
              borderRadius: 6,
              marginBottom: 1,
              textDecoration: "none",
              fontSize: 13,
              fontWeight: isActive ? 500 : 400,
              color: isActive ? "#FAFAFA" : "#A1A1AA",
              background: isActive ? "#27272A" : "transparent",
              borderLeft: isActive ? "2px solid #7F77DD" : "2px solid transparent",
              transition: "background 0.1s, color 0.1s",
            })}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={15}
                  color={isActive ? "#FAFAFA" : "#71717A"}
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "0.5px solid #27272A",
          fontSize: 10,
          color: "#52525B",
          lineHeight: 1.5,
        }}
      >
        v0.1.0 &middot; 6 teams &middot; 832 engineers
      </div>
    </div>
  );
}
