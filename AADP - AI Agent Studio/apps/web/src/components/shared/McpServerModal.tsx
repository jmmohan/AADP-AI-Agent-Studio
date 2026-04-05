import React, { useState, useEffect } from "react";
import { X, Zap, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateMcpServer,
  useUpdateMcpServer,
  useTestMcpServer,
} from "../../hooks/useMcpServers.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ServerData = Record<string, any>;

interface Props {
  server?: ServerData | null; // null = create mode, object = edit mode
  onClose: () => void;
}

const CATEGORIES = [
  "Project Management",
  "Source Control",
  "CI/CD",
  "Documentation",
  "Monitoring",
  "Code Quality",
  "Deployment",
  "Testing",
  "Incident Management",
  "AI/ML",
  "Communication",
  "Other",
];

const ICONS = [
  "Layers", "Github", "GitBranch", "BookOpen", "Activity", "BarChart2",
  "Rocket", "TestTube", "Bell", "MessageSquare", "Zap", "Server",
  "Database", "Shield", "Cloud", "Code2", "Settings", "Terminal",
];

const AUTH_TYPES = [
  { value: "NONE", label: "None" },
  { value: "API_KEY", label: "API Key" },
  { value: "BEARER_TOKEN", label: "Bearer Token" },
  { value: "OAUTH2", label: "OAuth 2.0" },
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  border: "0.5px solid #D4D4D8",
  borderRadius: 6,
  fontSize: 13,
  color: "#18181B",
  background: "#fff",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 500,
  color: "#374151",
  marginBottom: 4,
};

export default function McpServerModal({ server, onClose }: Props) {
  const isEdit = !!server;
  const createMut = useCreateMcpServer();
  const updateMut = useUpdateMcpServer();
  const testMut = useTestMcpServer();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [icon, setIcon] = useState("Server");
  const [url, setUrl] = useState("");
  const [authType, setAuthType] = useState("NONE");

  // Auth config fields
  const [apiKey, setApiKey] = useState("");
  const [headerName, setHeaderName] = useState("");
  const [bearerToken, setBearerToken] = useState("");
  const [email, setEmail] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [tokenUrl, setTokenUrl] = useState("");
  const [scopes, setScopes] = useState("");
  // Jira-specific
  const [storyPointsField, setStoryPointsField] = useState("customfield_10016");

  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (server) {
      setName(server.name ?? "");
      setSlug(server.slug ?? "");
      setDescription(server.description ?? "");
      setCategory(server.category ?? "Other");
      setIcon(server.icon ?? "Server");
      setUrl(server.url ?? "");
      setAuthType(server.authType ?? "NONE");
      const cfg = server.authConfig ?? {};
      setApiKey(cfg.apiKey ?? cfg.apiToken ?? "");
      setHeaderName(cfg.headerName ?? "");
      setBearerToken(cfg.token ?? "");
      setEmail(cfg.email ?? "");
      setClientId(cfg.clientId ?? "");
      setClientSecret(cfg.clientSecret ?? "");
      setTokenUrl(cfg.tokenUrl ?? "");
      setScopes(cfg.scopes ?? "");
      setStoryPointsField(cfg.storyPointsField ?? "customfield_10016");
    }
  }, [server]);

  const autoSlug = (n: string) =>
    n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit) setSlug(autoSlug(val));
  };

  const buildAuthConfig = (): Record<string, unknown> | undefined => {
    if (authType === "NONE") return undefined;
    if (authType === "API_KEY") {
      const cfg: Record<string, string> = {};
      if (apiKey) cfg.apiKey = apiKey;
      if (email) cfg.email = email;
      if (apiKey && email) { cfg.apiToken = apiKey; } // Jira convention
      if (headerName) cfg.headerName = headerName;
      if (storyPointsField) cfg.storyPointsField = storyPointsField;
      return cfg;
    }
    if (authType === "BEARER_TOKEN") {
      return bearerToken ? { token: bearerToken } : undefined;
    }
    if (authType === "OAUTH2") {
      const cfg: Record<string, string> = {};
      if (clientId) cfg.clientId = clientId;
      if (clientSecret) cfg.clientSecret = clientSecret;
      if (tokenUrl) cfg.tokenUrl = tokenUrl;
      if (scopes) cfg.scopes = scopes;
      return cfg;
    }
    return undefined;
  };

  const handleSave = async () => {
    if (!name || !url) {
      toast.error("Name and URL are required");
      return;
    }
    try {
      if (isEdit) {
        await updateMut.mutateAsync({
          id: server!.id,
          name,
          description: description || undefined,
          category,
          icon,
          url,
          authType,
          authConfig: buildAuthConfig(),
        });
        toast.success("MCP server updated");
      } else {
        if (!slug) {
          toast.error("Slug is required");
          return;
        }
        await createMut.mutateAsync({
          name,
          slug,
          description: description || undefined,
          category,
          icon,
          url,
          authType,
          authConfig: buildAuthConfig(),
        });
        toast.success("MCP server created");
      }
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save";
      toast.error(msg);
    }
  };

  const handleTest = async () => {
    if (!isEdit) return;
    setTestResult(null);
    try {
      const result = await testMut.mutateAsync(server!.id);
      setTestResult({
        ok: result.connectionSuccess,
        msg: result.connectionSuccess
          ? `Connected in ${result.latencyMs}ms`
          : result.error || "Connection failed",
      });
    } catch {
      setTestResult({ ok: false, msg: "Test request failed" });
    }
  };

  const saving = createMut.isPending || updateMut.isPending;
  const isJiraLike = category === "Project Management";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.4)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          width: 560,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 24px",
            borderBottom: "0.5px solid #E4E4E7",
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#18181B" }}>
            {isEdit ? "Configure MCP server" : "Add MCP server"}
          </h2>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#71717A", display: "flex" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Name + Slug row */}
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Name *</label>
              <input
                value={name}
                onChange={(e) => handleNameChange((e.target as HTMLInputElement).value)}
                placeholder="e.g. Jira Cloud"
                style={inputStyle}
              />
            </div>
            <div style={{ width: 180 }}>
              <label style={labelStyle}>Slug {!isEdit && "*"}</label>
              <input
                value={slug}
                onChange={(e) => setSlug((e.target as HTMLInputElement).value)}
                disabled={isEdit}
                placeholder="jira-cloud"
                style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12, ...(isEdit ? { background: "#F3F4F6", color: "#71717A" } : {}) }}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Description</label>
            <input
              value={description}
              onChange={(e) => setDescription((e.target as HTMLInputElement).value)}
              placeholder="Brief description of this MCP server"
              style={inputStyle}
            />
          </div>

          {/* Category + Icon row */}
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ ...inputStyle, appearance: "auto", cursor: "pointer" }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ width: 160 }}>
              <label style={labelStyle}>Icon</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                style={{ ...inputStyle, appearance: "auto", cursor: "pointer" }}
              >
                {ICONS.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
          </div>

          {/* URL */}
          <div>
            <label style={labelStyle}>Server URL *</label>
            <input
              value={url}
              onChange={(e) => setUrl((e.target as HTMLInputElement).value)}
              placeholder="https://your-instance.atlassian.net"
              style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
            />
          </div>

          {/* Divider */}
          <div style={{ borderTop: "0.5px solid #E4E4E7", margin: "4px 0" }} />

          {/* Auth Type */}
          <div>
            <label style={labelStyle}>Authentication</label>
            <div style={{ display: "flex", gap: 6 }}>
              {AUTH_TYPES.map((at) => (
                <button
                  key={at.value}
                  onClick={() => setAuthType(at.value)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 6,
                    border: authType === at.value ? "1px solid #7F77DD" : "0.5px solid #D4D4D8",
                    background: authType === at.value ? "#F5F3FF" : "#fff",
                    color: authType === at.value ? "#7F77DD" : "#374151",
                    fontSize: 12,
                    fontWeight: authType === at.value ? 500 : 400,
                    cursor: "pointer",
                  }}
                >
                  {at.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic auth fields */}
          {authType === "API_KEY" && (
            <div style={{ background: "#F9FAFB", border: "0.5px solid #E4E4E7", borderRadius: 8, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              {isJiraLike && (
                <div>
                  <label style={labelStyle}>Email (Jira account)</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
                    placeholder="you@company.com"
                    style={inputStyle}
                  />
                </div>
              )}
              <div>
                <label style={labelStyle}>{isJiraLike ? "API Token" : "API Key"}</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey((e.target as HTMLInputElement).value)}
                  placeholder={isJiraLike ? "Atlassian API token" : "Your API key"}
                  style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
                />
              </div>
              {!isJiraLike && (
                <div>
                  <label style={labelStyle}>Header name (optional)</label>
                  <input
                    value={headerName}
                    onChange={(e) => setHeaderName((e.target as HTMLInputElement).value)}
                    placeholder="Authorization"
                    style={inputStyle}
                  />
                </div>
              )}
              {isJiraLike && (
                <div>
                  <label style={labelStyle}>Story Points field ID</label>
                  <input
                    value={storyPointsField}
                    onChange={(e) => setStoryPointsField((e.target as HTMLInputElement).value)}
                    placeholder="customfield_10016"
                    style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
                  />
                  <div style={{ fontSize: 10, color: "#A1A1AA", marginTop: 3 }}>
                    Jira custom field ID for story points (varies per instance)
                  </div>
                </div>
              )}
            </div>
          )}

          {authType === "BEARER_TOKEN" && (
            <div style={{ background: "#F9FAFB", border: "0.5px solid #E4E4E7", borderRadius: 8, padding: 14 }}>
              <label style={labelStyle}>Bearer Token</label>
              <input
                type="password"
                value={bearerToken}
                onChange={(e) => setBearerToken((e.target as HTMLInputElement).value)}
                placeholder="Personal access token or bearer token"
                style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
              />
            </div>
          )}

          {authType === "OAUTH2" && (
            <div style={{ background: "#F9FAFB", border: "0.5px solid #E4E4E7", borderRadius: 8, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Client ID</label>
                  <input
                    value={clientId}
                    onChange={(e) => setClientId((e.target as HTMLInputElement).value)}
                    placeholder="OAuth client ID"
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Client Secret</label>
                  <input
                    type="password"
                    value={clientSecret}
                    onChange={(e) => setClientSecret((e.target as HTMLInputElement).value)}
                    placeholder="OAuth client secret"
                    style={inputStyle}
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Token URL</label>
                <input
                  value={tokenUrl}
                  onChange={(e) => setTokenUrl((e.target as HTMLInputElement).value)}
                  placeholder="https://auth.provider.com/oauth/token"
                  style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
                />
              </div>
              <div>
                <label style={labelStyle}>Scopes (optional)</label>
                <input
                  value={scopes}
                  onChange={(e) => setScopes((e.target as HTMLInputElement).value)}
                  placeholder="read write admin"
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          {/* Test connection result */}
          {testResult && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 12px",
                borderRadius: 6,
                background: testResult.ok ? "#F0FDF4" : "#FEF2F2",
                border: `0.5px solid ${testResult.ok ? "#BBF7D0" : "#FECACA"}`,
              }}
            >
              {testResult.ok ? (
                <CheckCircle2 size={14} style={{ color: "#16A34A" }} />
              ) : (
                <XCircle size={14} style={{ color: "#DC2626" }} />
              )}
              <span style={{ fontSize: 12, color: testResult.ok ? "#166534" : "#991B1B" }}>
                {testResult.msg}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 24px",
            borderTop: "0.5px solid #E4E4E7",
          }}
        >
          <div>
            {isEdit && (
              <button
                onClick={handleTest}
                disabled={testMut.isPending}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "7px 14px",
                  background: "#fff",
                  border: "0.5px solid #D4D4D8",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                {testMut.isPending ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <Zap size={13} />}
                Test connection
              </button>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={onClose}
              style={{
                padding: "8px 18px",
                background: "#fff",
                border: "0.5px solid #D4D4D8",
                borderRadius: 6,
                fontSize: 13,
                color: "#374151",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: "8px 20px",
                background: saving ? "#A5A0E8" : "#7F77DD",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 500,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create server"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
