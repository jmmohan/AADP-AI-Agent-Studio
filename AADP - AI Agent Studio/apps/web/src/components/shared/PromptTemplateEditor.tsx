import React, { useState, useEffect } from "react";
import { Save, Plus, Trash2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import {
  usePromptTemplates,
  useUpdatePromptTemplate,
  useCreatePromptTemplate,
  useDeletePromptTemplate,
} from "../../hooks/usePromptTemplates.js";

interface Props {
  agentId: string;
}

export default function PromptTemplateEditor({ agentId }: Props) {
  const { data: templates = [], isLoading } = usePromptTemplates(agentId);
  const updateMut = useUpdatePromptTemplate();
  const createMut = useCreatePromptTemplate();
  const deleteMut = useDeletePromptTemplate();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTemplate, setEditTemplate] = useState("");
  const [editLabel, setEditLabel] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [dirty, setDirty] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLabel, setNewLabel] = useState("");

  const selected = templates.find((t) => t.id === selectedId);

  useEffect(() => {
    if (templates.length > 0 && !selectedId) {
      setSelectedId(templates[0].id);
    }
  }, [templates, selectedId]);

  useEffect(() => {
    if (selected) {
      setEditTemplate(selected.template);
      setEditLabel(selected.label);
      setEditDesc(selected.description ?? "");
      setDirty(false);
    }
  }, [selected]);

  const handleSave = async () => {
    if (!selected) return;
    try {
      await updateMut.mutateAsync({
        id: selected.id,
        agentId,
        label: editLabel,
        description: editDesc || undefined,
        template: editTemplate,
      });
      setDirty(false);
      toast.success("Template saved");
    } catch {
      toast.error("Failed to save template");
    }
  };

  const handleCreate = async () => {
    if (!newName || !newLabel) return;
    try {
      const result = await createMut.mutateAsync({
        agentId,
        name: newName,
        label: newLabel,
        template: "Enter your prompt template here.\n\nUse {{variableName}} for dynamic values.",
      });
      setSelectedId(result.id);
      setShowCreate(false);
      setNewName("");
      setNewLabel("");
      toast.success("Template created");
    } catch {
      toast.error("Failed to create template");
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    if (!confirm(`Delete template "${selected.label}"?`)) return;
    try {
      await deleteMut.mutateAsync({ id: selected.id, agentId });
      setSelectedId(null);
      toast.success("Template deleted");
    } catch {
      toast.error("Failed to delete template");
    }
  };

  // Extract {{variables}} from the template
  const variables = Array.from(
    new Set((editTemplate || "").match(/\{\{(\w+)\}\}/g)?.map((v) => v.slice(2, -2)) ?? []),
  );

  if (isLoading) {
    return <div style={{ padding: 20, color: "#71717A", fontSize: 13 }}>Loading templates...</div>;
  }

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {/* Main editor */}
      <div style={{ flex: 1 }}>
        {/* Template selector row */}
        <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <select
              value={selectedId ?? ""}
              onChange={(e) => {
                if (dirty && !confirm("Discard unsaved changes?")) return;
                setSelectedId(e.target.value);
              }}
              style={{
                width: "100%",
                padding: "8px 32px 8px 12px",
                border: "0.5px solid #D4D4D8",
                borderRadius: 6,
                fontSize: 13,
                color: "#18181B",
                background: "#fff",
                appearance: "none",
                cursor: "pointer",
              }}
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} ({t.name}) — v{t.version}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#71717A", pointerEvents: "none" }}
            />
          </div>
          <button
            onClick={() => setShowCreate(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "7px 12px",
              background: "#fff",
              border: "0.5px solid #D4D4D8",
              borderRadius: 6,
              fontSize: 12,
              color: "#374151",
              cursor: "pointer",
            }}
          >
            <Plus size={13} /> New
          </button>
          {selected && (
            <button
              onClick={handleDelete}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "7px 8px",
                background: "#fff",
                border: "0.5px solid #D4D4D8",
                borderRadius: 6,
                color: "#DC2626",
                cursor: "pointer",
              }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>

        {/* Create new template form */}
        {showCreate && (
          <div
            style={{
              background: "#F9FAFB",
              border: "0.5px solid #E4E4E7",
              borderRadius: 8,
              padding: 16,
              marginBottom: 12,
              display: "flex",
              gap: 8,
              alignItems: "flex-end",
            }}
          >
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: "#374151", marginBottom: 4 }}>
                Machine name
              </label>
              <input
                value={newName}
                onChange={(e) => setNewName((e.target as HTMLInputElement).value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                placeholder="e.g. epic-analysis"
                style={{ width: "100%", padding: "6px 10px", border: "0.5px solid #D4D4D8", borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: "#374151", marginBottom: 4 }}>
                Display label
              </label>
              <input
                value={newLabel}
                onChange={(e) => setNewLabel((e.target as HTMLInputElement).value)}
                placeholder="e.g. Epic Analysis"
                style={{ width: "100%", padding: "6px 10px", border: "0.5px solid #D4D4D8", borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
              />
            </div>
            <button
              onClick={handleCreate}
              disabled={!newName || !newLabel}
              style={{
                padding: "6px 14px",
                background: newName && newLabel ? "#7F77DD" : "#A5A0E8",
                color: "#fff",
                border: "none",
                borderRadius: 5,
                fontSize: 12,
                cursor: newName && newLabel ? "pointer" : "not-allowed",
              }}
            >
              Create
            </button>
            <button
              onClick={() => { setShowCreate(false); setNewName(""); setNewLabel(""); }}
              style={{ padding: "6px 10px", background: "#fff", border: "0.5px solid #D4D4D8", borderRadius: 5, fontSize: 12, cursor: "pointer" }}
            >
              Cancel
            </button>
          </div>
        )}

        {selected && (
          <>
            {/* Label and description */}
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input
                value={editLabel}
                onChange={(e) => { setEditLabel((e.target as HTMLInputElement).value); setDirty(true); }}
                style={{
                  flex: 1,
                  padding: "7px 10px",
                  border: "0.5px solid #D4D4D8",
                  borderRadius: 5,
                  fontSize: 13,
                  fontWeight: 500,
                }}
                placeholder="Template label"
              />
              <input
                value={editDesc}
                onChange={(e) => { setEditDesc((e.target as HTMLInputElement).value); setDirty(true); }}
                style={{
                  flex: 2,
                  padding: "7px 10px",
                  border: "0.5px solid #D4D4D8",
                  borderRadius: 5,
                  fontSize: 12,
                  color: "#71717A",
                }}
                placeholder="Optional description"
              />
            </div>

            {/* Template textarea */}
            <textarea
              value={editTemplate}
              onChange={(e) => { setEditTemplate((e.target as HTMLTextAreaElement).value); setDirty(true); }}
              style={{
                width: "100%",
                minHeight: 360,
                padding: 14,
                border: "0.5px solid #D4D4D8",
                borderRadius: 8,
                fontSize: 12.5,
                fontFamily: "'SF Mono', 'Cascadia Code', 'Fira Code', monospace",
                lineHeight: 1.7,
                color: "#18181B",
                background: "#FAFAFA",
                resize: "vertical",
                boxSizing: "border-box",
              }}
            />

            {/* Save bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <span style={{ fontSize: 11, color: "#A1A1AA" }}>
                Version {selected.version} &middot; {dirty ? "Unsaved changes" : "Saved"}
              </span>
              <button
                onClick={handleSave}
                disabled={!dirty || updateMut.isPending}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 18px",
                  background: dirty ? "#7F77DD" : "#D4D4D8",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: dirty ? "pointer" : "not-allowed",
                }}
              >
                <Save size={14} />
                {updateMut.isPending ? "Saving..." : "Save template"}
              </button>
            </div>
          </>
        )}

        {!selected && templates.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "#71717A", fontSize: 13 }}>
            No prompt templates yet. Click <strong>New</strong> to create one.
          </div>
        )}
      </div>

      {/* Variables sidebar */}
      {selected && variables.length > 0 && (
        <div
          style={{
            width: 200,
            background: "#F9FAFB",
            border: "0.5px solid #E4E4E7",
            borderRadius: 8,
            padding: 14,
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Variables
          </div>
          {variables.map((v) => (
            <div
              key={v}
              style={{
                padding: "4px 8px",
                marginBottom: 4,
                background: "#EDE9FE",
                borderRadius: 4,
                fontSize: 11,
                fontFamily: "monospace",
                color: "#7F77DD",
              }}
            >
              {`{{${v}}}`}
            </div>
          ))}
          <div style={{ fontSize: 10, color: "#A1A1AA", marginTop: 8, lineHeight: 1.4 }}>
            Variables are substituted at generation time with actual values from the epic and context.
          </div>
        </div>
      )}
    </div>
  );
}
