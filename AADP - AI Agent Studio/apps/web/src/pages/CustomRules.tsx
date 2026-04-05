import React, { useState } from "react";
import {
  Edit3,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Info,
  Plus,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader.js";
import {
  useCustomRules,
  useDeleteRule,
  useToggleRule,
} from "../hooks/useCustomRules.js";
import { CUSTOM_RULES } from "../lib/mockData.js";
import { toast } from "sonner";

const SCOPE_COLORS: Record<string, { bg: string; text: string }> = {
  global: { bg: "#F5F3FF", text: "#7F77DD" },
  "po-agent": { bg: "#FEF3C7", text: "#92400E" },
  "code-agent": { bg: "#F0FDF4", text: "#166534" },
  "arch-agent": { bg: "#EFF6FF", text: "#1E40AF" },
  "test-agent": { bg: "#FFF7ED", text: "#9A3412" },
  "review-agent": { bg: "#FDF4FF", text: "#6B21A8" },
  "deploy-agent": { bg: "#FEF2F2", text: "#991B1B" },
  "monitor-agent": { bg: "#ECFDF5", text: "#065F46" },
};

type Rule = typeof CUSTOM_RULES[0];

export default function CustomRules() {
  const { data: rules = CUSTOM_RULES } = useCustomRules();
  const deleteMutation = useDeleteRule();
  const toggleMutation = useToggleRule();

  const [localRules, setLocalRules] = useState<Rule[]>(
    rules as Rule[]
  );

  // Sync when query data changes
  React.useEffect(() => {
    setLocalRules(rules as Rule[]);
  }, [rules]);

  const handleToggle = (id: string) => {
    setLocalRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
    toggleMutation.mutate(id);
  };

  const handleDelete = (id: string, title: string) => {
    if (!window.confirm(`Delete rule "${title}"?`)) return;
    setLocalRules((prev) => prev.filter((r) => r.id !== id));
    deleteMutation.mutate(id);
    toast.success("Rule deleted");
  };

  const enabledCount = localRules.filter((r) => r.enabled).length;

  return (
    <div>
      <PageHeader
        title="Custom rules"
        description={`${enabledCount}/${localRules.length} rules active — applied to all agent prompts`}
        action={{
          label: "Add rule",
          onClick: () => toast.info("Rule editor coming soon"),
          color: "#BA7517",
        }}
      />

      {/* Rules list */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #E4E4E7",
          borderRadius: 10,
          overflow: "hidden",
          marginBottom: 14,
        }}
      >
        {localRules.map((rule, i) => {
          const scopeStyle =
            SCOPE_COLORS[rule.scope] ?? SCOPE_COLORS["global"];

          return (
            <div
              key={rule.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                padding: "14px 16px",
                borderBottom:
                  i < localRules.length - 1
                    ? "0.5px solid #F3F4F6"
                    : "none",
                opacity: rule.enabled ? 1 : 0.55,
                transition: "opacity 0.15s",
              }}
            >
              {/* Toggle */}
              <button
                onClick={() => handleToggle(rule.id)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {rule.enabled ? (
                  <ToggleRight size={20} color="#7F77DD" />
                ) : (
                  <ToggleLeft size={20} color="#D4D4D8" />
                )}
              </button>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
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
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#18181B",
                    }}
                  >
                    {rule.title}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 500,
                      padding: "1px 7px",
                      borderRadius: 9999,
                      background: scopeStyle.bg,
                      color: scopeStyle.text,
                    }}
                  >
                    {rule.scope}
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    color: "#71717A",
                    lineHeight: 1.5,
                  }}
                >
                  {rule.text}
                </p>
              </div>

              {/* Actions */}
              <div
                style={{
                  display: "flex",
                  gap: 4,
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <button
                  onClick={() => toast.info("Rule editor coming soon")}
                  style={{
                    width: 28,
                    height: 28,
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
                  <Edit3 size={12} />
                </button>
                <button
                  onClick={() => handleDelete(rule.id, rule.title)}
                  style={{
                    width: 28,
                    height: 28,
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
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info card */}
      <div
        style={{
          background: "#EFF6FF",
          border: "0.5px solid #BFDBFE",
          borderRadius: 8,
          padding: "12px 14px",
          display: "flex",
          gap: 10,
        }}
      >
        <Info size={15} color="#1D4ED8" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#1E40AF",
              marginBottom: 3,
            }}
          >
            How custom rules work
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 11,
              color: "#1D4ED8",
              lineHeight: 1.5,
            }}
          >
            Rules are injected into every agent system prompt at execution time.
            Global rules apply to all agents. Agent-scoped rules only apply to
            the specific agent. Rules marked inactive are excluded from prompt
            injection. Use rules to enforce standards, domain terminology, and
            output formats across your entire AI delivery pipeline.
          </p>
        </div>
      </div>
    </div>
  );
}
