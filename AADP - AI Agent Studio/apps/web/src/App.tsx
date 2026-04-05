import React from "react";
import { Routes, Route } from "react-router-dom";
import AppShell from "./components/layout/AppShell.js";

// Pages
import Login from "./pages/Login.js";
import Dashboard from "./pages/Dashboard.js";
import AgentCatalog from "./pages/AgentCatalog.js";
import AgentDetail from "./pages/AgentDetail.js";
import FlowDesigner from "./pages/FlowDesigner.js";
import FlowDetail from "./pages/FlowDetail.js";
import Executions from "./pages/Executions.js";
import ExecutionDetail from "./pages/ExecutionDetail.js";
import AgenticChat from "./pages/AgenticChat.js";
import McpManager from "./pages/McpManager.js";
import CustomRules from "./pages/CustomRules.js";
// POWorkspace is now embedded in AgentDetail for product-owner slug

export default function App() {
  return (
    <Routes>
      {/* Auth routes — no AppShell */}
      <Route path="/login" element={<Login />} />

      {/* App routes — wrapped in AppShell */}
      <Route
        path="/"
        element={
          <AppShell>
            <Dashboard />
          </AppShell>
        }
      />
      <Route
        path="/agents"
        element={
          <AppShell>
            <AgentCatalog />
          </AppShell>
        }
      />
      <Route
        path="/agents/:slug"
        element={
          <AppShell>
            <AgentDetail />
          </AppShell>
        }
      />
      <Route
        path="/flows"
        element={
          <AppShell>
            <FlowDesigner />
          </AppShell>
        }
      />
      <Route
        path="/flows/:slug"
        element={
          <AppShell>
            <FlowDetail />
          </AppShell>
        }
      />
      <Route
        path="/executions"
        element={
          <AppShell>
            <Executions />
          </AppShell>
        }
      />
      <Route
        path="/executions/:id"
        element={
          <AppShell>
            <ExecutionDetail />
          </AppShell>
        }
      />
      <Route
        path="/chat"
        element={
          <AppShell>
            <AgenticChat />
          </AppShell>
        }
      />
      <Route
        path="/mcp"
        element={
          <AppShell>
            <McpManager />
          </AppShell>
        }
      />
      <Route
        path="/rules"
        element={
          <AppShell>
            <CustomRules />
          </AppShell>
        }
      />

      {/* Fallback */}
      <Route
        path="*"
        element={
          <AppShell>
            <Dashboard />
          </AppShell>
        }
      />
    </Routes>
  );
}
