import React, { useState } from "react";
import {
  Search, Sparkles, Check, Send, Trash2, ChevronDown, ChevronRight,
  Plus, Minus, Loader2, CheckCircle2, XCircle, ExternalLink,
} from "lucide-react";
import StatusPill from "../shared/StatusPill.js";
import { useMcpServers } from "../../hooks/useMcpServers.js";
import {
  useEpics, useEpicStories, useGenerateStories,
  useUpdateStory, useDeleteStory, useUpdateStoryStatus, usePublishStories,
} from "../../hooks/usePOWorkspace.js";
import { toast } from "sonner";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "#DC2626", HIGH: "#BA7517", MEDIUM: "#378ADD", LOW: "#71717A",
};

const STATUS_MAP: Record<string, string> = {
  DRAFT: "pending", REVIEWED: "active", PUBLISHING: "running",
  PUBLISHED: "completed", FAILED: "failed",
};

// ─── Story Card ───────────────────────────────────────────────────────────────

function StoryCard({
  story, selected, onSelect, onToggle, expanded, onExpand,
}: {
  story: R; selected: boolean; onSelect: () => void;
  onToggle: () => void; expanded: boolean; onExpand: () => void;
}) {
  return (
    <div
      style={{
        background: selected ? "#F5F3FF" : "#fff",
        border: selected ? "1px solid #C4B5FD" : "0.5px solid #E4E4E7",
        borderRadius: 8, padding: "12px 14px", marginBottom: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="checkbox" checked={selected} onChange={onSelect}
          style={{ accentColor: "#7F77DD", cursor: "pointer" }}
        />
        <button
          onClick={onExpand}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", color: "#71717A" }}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#18181B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {story.title}
          </div>
        </div>
        {story.storyPoints != null && (
          <span style={{
            fontSize: 11, fontWeight: 600, color: "#7F77DD",
            background: "#EDE9FE", borderRadius: 4, padding: "1px 7px", minWidth: 20, textAlign: "center",
          }}>
            {story.storyPoints}
          </span>
        )}
        <span style={{
          fontSize: 10, color: PRIORITY_COLORS[story.priority] ?? "#71717A",
          fontWeight: 500,
        }}>
          {story.priority}
        </span>
        <StatusPill status={STATUS_MAP[story.status] ?? "pending"} />
        {story.jiraKey && (
          <span style={{ fontSize: 10, color: "#7F77DD", fontFamily: "monospace" }}>{story.jiraKey}</span>
        )}
      </div>

      {expanded && (
        <div style={{ marginTop: 10, paddingLeft: 30 }}>
          <div style={{ fontSize: 12, color: "#374151", lineHeight: 1.5, marginBottom: 8 }}>
            {story.description}
          </div>
          {story.acceptanceCriteria?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, color: "#A1A1AA", textTransform: "uppercase", marginBottom: 4 }}>
                Acceptance Criteria ({story.acceptanceCriteria.length})
              </div>
              {story.acceptanceCriteria.map((ac: R, i: number) => (
                <div key={ac.id ?? i} style={{
                  background: "#F9FAFB", border: "0.5px solid #E4E4E7", borderRadius: 6,
                  padding: "8px 10px", marginBottom: 4, fontSize: 11, lineHeight: 1.5, color: "#374151",
                }}>
                  <div><strong style={{ color: "#7F77DD" }}>Given</strong> {ac.given}</div>
                  <div><strong style={{ color: "#7F77DD" }}>When</strong> {ac.when}</div>
                  <div><strong style={{ color: "#7F77DD" }}>Then</strong> {ac.then}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Story Editor Panel ───────────────────────────────────────────────────────

function StoryEditor({
  story, onSave, onDelete,
}: {
  story: R; onSave: (data: R) => void; onDelete: () => void;
}) {
  const [title, setTitle] = useState(story.title);
  const [description, setDescription] = useState(story.description);
  const [points, setPoints] = useState<string>(story.storyPoints?.toString() ?? "");
  const [priority, setPriority] = useState(story.priority ?? "MEDIUM");
  const [acs, setAcs] = useState<Array<{ given: string; when: string; then: string }>>(
    story.acceptanceCriteria?.map((a: R) => ({ given: a.given, when: a.when, then: a.then })) ?? [],
  );

  const handleSave = () => {
    onSave({
      title, description,
      storyPoints: points ? parseInt(points) : null,
      priority,
      acceptanceCriteria: acs,
    });
  };

  const updateAc = (idx: number, field: string, value: string) => {
    setAcs((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "7px 10px", border: "0.5px solid #D4D4D8",
    borderRadius: 5, fontSize: 12, color: "#18181B", boxSizing: "border-box",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#18181B", marginBottom: 2 }}>Edit Story</div>

      <div>
        <label style={{ fontSize: 10, fontWeight: 500, color: "#71717A", marginBottom: 2, display: "block" }}>Title</label>
        <input value={title} onChange={(e) => setTitle((e.target as HTMLInputElement).value)} style={inputStyle} />
      </div>

      <div>
        <label style={{ fontSize: 10, fontWeight: 500, color: "#71717A", marginBottom: 2, display: "block" }}>Description</label>
        <textarea value={description} onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
          style={{ ...inputStyle, minHeight: 80, resize: "vertical", fontFamily: "inherit", lineHeight: 1.5 }} />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 10, fontWeight: 500, color: "#71717A", marginBottom: 2, display: "block" }}>Story Points</label>
          <input type="number" min="0" max="100" value={points}
            onChange={(e) => setPoints((e.target as HTMLInputElement).value)} style={inputStyle} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 10, fontWeight: 500, color: "#71717A", marginBottom: 2, display: "block" }}>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}
            style={{ ...inputStyle, appearance: "auto" }}>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <label style={{ fontSize: 10, fontWeight: 500, color: "#71717A" }}>Acceptance Criteria</label>
          <button onClick={() => setAcs((prev) => [...prev, { given: "", when: "", then: "" }])}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#7F77DD", fontSize: 11, display: "flex", alignItems: "center", gap: 3 }}>
            <Plus size={12} /> Add
          </button>
        </div>
        {acs.map((ac, i) => (
          <div key={i} style={{ background: "#F9FAFB", border: "0.5px solid #E4E4E7", borderRadius: 6, padding: 8, marginBottom: 6, position: "relative" }}>
            <button onClick={() => setAcs((prev) => prev.filter((_, j) => j !== i))}
              style={{ position: "absolute", top: 4, right: 4, background: "none", border: "none", cursor: "pointer", color: "#DC2626", padding: 2 }}>
              <Minus size={11} />
            </button>
            {(["given", "when", "then"] as const).map((field) => (
              <div key={field} style={{ marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: "#7F77DD", textTransform: "capitalize" }}>{field}: </span>
                <input value={ac[field]} onChange={(e) => updateAc(i, field, (e.target as HTMLInputElement).value)}
                  style={{ ...inputStyle, padding: "4px 8px", fontSize: 11, marginTop: 1 }} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
        <button onClick={handleSave} style={{
          flex: 1, padding: "8px", background: "#7F77DD", color: "#fff", border: "none",
          borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer",
        }}>Save Changes</button>
        <button onClick={onDelete} style={{
          padding: "8px 12px", background: "#fff", color: "#DC2626",
          border: "0.5px solid #FECACA", borderRadius: 6, fontSize: 12, cursor: "pointer",
        }}><Trash2 size={12} /></button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function POWorkspacePanel() {
  const { data: allServers = [] } = useMcpServers();
  const jiraServers = (allServers as R[]).filter((s) => s.category === "Project Management");

  const [mcpServerId, setMcpServerId] = useState("");
  const [projectKey, setProjectKey] = useState("");
  const [fetched, setFetched] = useState(false);
  const [selectedEpicId, setSelectedEpicId] = useState<string | null>(null);
  const [selectedStoryIds, setSelectedStoryIds] = useState<Set<string>>(new Set());
  const [expandedStoryId, setExpandedStoryId] = useState<string | null>(null);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);

  const { data: epics = [], isLoading: epicsLoading, refetch: refetchEpics, error: epicsError } = useEpics(
    fetched ? mcpServerId : "", fetched ? projectKey : "",
  );
  const { data: stories = [], isLoading: storiesLoading } = useEpicStories(selectedEpicId ?? "");

  const generateMut = useGenerateStories();
  const updateMut = useUpdateStory();
  const deleteMut = useDeleteStory();
  const statusMut = useUpdateStoryStatus();
  const publishMut = usePublishStories();

  const selectedEpic = (epics as R[]).find((e) => e.id === selectedEpicId);
  const editingStory = (stories as R[]).find((s) => s.id === editingStoryId);

  const handleFetchEpics = () => {
    if (!mcpServerId || !projectKey) { toast.error("Select a Jira server and enter a project key"); return; }
    setFetched(true);
    setSelectedEpicId(null);
    refetchEpics();
  };

  const handleGenerate = () => {
    if (!selectedEpicId || !mcpServerId) return;
    generateMut.mutate(
      { epicId: selectedEpicId, mcpServerId },
      {
        onSuccess: (data) => toast.success(`Generated ${data.length} stories`),
        onError: (err) => toast.error(err instanceof Error ? err.message : "Generation failed"),
      },
    );
  };

  const handleSaveStory = (data: R) => {
    if (!editingStoryId) return;
    updateMut.mutate(
      { id: editingStoryId, ...data },
      {
        onSuccess: () => { toast.success("Story saved"); setEditingStoryId(null); },
        onError: () => toast.error("Failed to save"),
      },
    );
  };

  const handleDeleteStory = () => {
    if (!editingStoryId) return;
    if (!confirm("Delete this story?")) return;
    deleteMut.mutate(editingStoryId, {
      onSuccess: () => { toast.success("Deleted"); setEditingStoryId(null); },
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedStoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleMarkReviewed = () => {
    const ids = Array.from(selectedStoryIds);
    Promise.all(ids.map((id) => statusMut.mutateAsync({ id, status: "REVIEWED" }))).then(() => {
      toast.success(`${ids.length} stories marked as Reviewed`);
      setSelectedStoryIds(new Set());
    });
  };

  const handlePublish = () => {
    const ids = Array.from(selectedStoryIds);
    const reviewedIds = (stories as R[])
      .filter((s) => ids.includes(s.id) && s.status === "REVIEWED")
      .map((s) => s.id);
    if (reviewedIds.length === 0) { toast.error("Select reviewed stories to publish"); return; }
    if (!confirm(`Publish ${reviewedIds.length} stories to Jira?`)) return;
    publishMut.mutate(
      { storyIds: reviewedIds, mcpServerId },
      {
        onSuccess: (data) => {
          toast.success(`Published ${data.published}, failed ${data.failed}`);
          setSelectedStoryIds(new Set());
        },
        onError: () => toast.error("Publish failed"),
      },
    );
  };

  return (
    <div>
      {/* Top bar — Jira config */}
      <div style={{
        display: "flex", gap: 8, alignItems: "flex-end", marginBottom: 16,
        background: "#fff", border: "0.5px solid #E4E4E7", borderRadius: 10, padding: "14px 18px",
      }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 11, fontWeight: 500, color: "#374151", marginBottom: 3, display: "block" }}>Jira Server</label>
          <select value={mcpServerId} onChange={(e) => { setMcpServerId(e.target.value); setFetched(false); }}
            style={{ width: "100%", padding: "7px 10px", border: "0.5px solid #D4D4D8", borderRadius: 6, fontSize: 12, appearance: "auto" }}>
            <option value="">Select Jira server...</option>
            {jiraServers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div style={{ width: 140 }}>
          <label style={{ fontSize: 11, fontWeight: 500, color: "#374151", marginBottom: 3, display: "block" }}>Project Key</label>
          <input value={projectKey} onChange={(e) => { setProjectKey((e.target as HTMLInputElement).value.toUpperCase()); setFetched(false); }}
            placeholder="PLAT" style={{ width: "100%", padding: "7px 10px", border: "0.5px solid #D4D4D8", borderRadius: 6, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }} />
        </div>
        <button onClick={handleFetchEpics} disabled={epicsLoading}
          style={{
            padding: "8px 18px", background: "#7F77DD", color: "#fff", border: "none",
            borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 5,
          }}>
          {epicsLoading ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <Search size={13} />}
          Fetch Epics
        </button>
      </div>

      {/* Main 3-panel layout */}
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        {/* Left — Epic list */}
        <div style={{
          width: 280, minWidth: 280, background: "#fff", border: "0.5px solid #E4E4E7",
          borderRadius: 10, overflow: "hidden", maxHeight: "calc(100vh - 240px)", overflowY: "auto",
        }}>
          <div style={{ padding: "12px 14px", borderBottom: "0.5px solid #E4E4E7", fontSize: 12, fontWeight: 600, color: "#18181B" }}>
            Epics {(epics as R[]).length > 0 && <span style={{ color: "#71717A", fontWeight: 400 }}>({(epics as R[]).length})</span>}
          </div>
          {(epics as R[]).length === 0 && !epicsLoading && (
            <div style={{ padding: 20, textAlign: "center", fontSize: 12 }}>
              {epicsError ? (
                <div style={{ color: "#DC2626" }}>
                  {epicsError instanceof Error ? epicsError.message : "Failed to fetch epics"}
                </div>
              ) : (
                <span style={{ color: "#A1A1AA" }}>
                  {fetched ? "No epics found" : "Select a server and fetch epics"}
                </span>
              )}
            </div>
          )}
          {(epics as R[]).map((epic) => (
            <div
              key={epic.id}
              onClick={() => { setSelectedEpicId(epic.id); setEditingStoryId(null); setSelectedStoryIds(new Set()); }}
              style={{
                padding: "10px 14px", cursor: "pointer",
                borderBottom: "0.5px solid #E4E4E7",
                background: selectedEpicId === epic.id ? "#F5F3FF" : "transparent",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 11, fontFamily: "monospace", color: "#7F77DD", fontWeight: 600 }}>{epic.jiraKey}</span>
                <StatusPill status={epic.status === "Done" ? "completed" : epic.status === "In Progress" ? "running" : "pending"} />
              </div>
              <div style={{ fontSize: 12, color: "#18181B", lineHeight: 1.3 }}>{epic.summary}</div>
              {epic._count?.userStories > 0 && (
                <div style={{ fontSize: 10, color: "#71717A", marginTop: 3 }}>
                  {epic._count.userStories} stories
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Center — Stories */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {selectedEpic ? (
            <>
              {/* Epic header */}
              <div style={{
                background: "#fff", border: "0.5px solid #E4E4E7", borderRadius: 10,
                padding: "14px 18px", marginBottom: 12,
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 14, fontFamily: "monospace", color: "#7F77DD", fontWeight: 700 }}>{selectedEpic.jiraKey}</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#18181B" }}>{selectedEpic.summary}</span>
                  </div>
                  <button onClick={handleGenerate} disabled={generateMut.isPending}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "8px 18px", background: generateMut.isPending ? "#A5A0E8" : "#7F77DD",
                      color: "#fff", border: "none", borderRadius: 6, fontSize: 13,
                      fontWeight: 500, cursor: generateMut.isPending ? "not-allowed" : "pointer",
                    }}>
                    {generateMut.isPending
                      ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Generating...</>
                      : <><Sparkles size={14} /> Generate Stories</>}
                  </button>
                </div>
                {selectedEpic.description && (
                  <div style={{ fontSize: 12, color: "#71717A", lineHeight: 1.4 }}>
                    {selectedEpic.description.slice(0, 300)}
                    {selectedEpic.description.length > 300 && "..."}
                  </div>
                )}
              </div>

              {/* Stories list */}
              {storiesLoading ? (
                <div style={{ textAlign: "center", padding: 20, color: "#71717A", fontSize: 12 }}>Loading stories...</div>
              ) : (stories as R[]).length === 0 ? (
                <div style={{
                  textAlign: "center", padding: 40, color: "#A1A1AA", fontSize: 13,
                  background: "#fff", border: "0.5px solid #E4E4E7", borderRadius: 10,
                }}>
                  No stories yet. Click <strong>Generate Stories</strong> to create user stories from this epic.
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#18181B", marginBottom: 8 }}>
                    User Stories ({(stories as R[]).length})
                    {selectedStoryIds.size > 0 && (
                      <span style={{ color: "#7F77DD", fontWeight: 400 }}> — {selectedStoryIds.size} selected</span>
                    )}
                  </div>
                  {(stories as R[]).map((story) => (
                    <StoryCard
                      key={story.id}
                      story={story}
                      selected={selectedStoryIds.has(story.id)}
                      onSelect={() => toggleSelect(story.id)}
                      expanded={expandedStoryId === story.id}
                      onExpand={() => {
                        setExpandedStoryId(expandedStoryId === story.id ? null : story.id);
                        setEditingStoryId(story.id);
                      }}
                      onToggle={() => {}}
                    />
                  ))}
                </>
              )}

              {/* Bottom action bar */}
              {selectedStoryIds.size > 0 && (
                <div style={{
                  position: "sticky", bottom: 0, background: "#fff",
                  border: "0.5px solid #E4E4E7", borderRadius: 10,
                  padding: "10px 16px", marginTop: 12,
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  boxShadow: "0 -2px 8px rgba(0,0,0,0.04)",
                }}>
                  <span style={{ fontSize: 12, color: "#374151" }}>{selectedStoryIds.size} stories selected</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={handleMarkReviewed} disabled={statusMut.isPending}
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "7px 14px", background: "#F0FDF4", color: "#166534",
                        border: "0.5px solid #BBF7D0", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer",
                      }}>
                      <Check size={13} /> Mark Reviewed
                    </button>
                    <button onClick={handlePublish} disabled={publishMut.isPending}
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "7px 14px", background: "#7F77DD", color: "#fff",
                        border: "none", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer",
                      }}>
                      {publishMut.isPending
                        ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                        : <Send size={13} />}
                      Publish to Jira
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{
              textAlign: "center", padding: 60, color: "#A1A1AA", fontSize: 13,
              background: "#fff", border: "0.5px solid #E4E4E7", borderRadius: 10,
            }}>
              Select an epic from the left panel to view and generate user stories.
            </div>
          )}
        </div>

        {/* Right — Story editor */}
        {editingStory && (
          <div style={{
            width: 320, minWidth: 320, background: "#fff", border: "0.5px solid #E4E4E7",
            borderRadius: 10, padding: 16, maxHeight: "calc(100vh - 240px)", overflowY: "auto",
          }}>
            <StoryEditor
              key={editingStory.id}
              story={editingStory}
              onSave={handleSaveStory}
              onDelete={handleDeleteStory}
            />
          </div>
        )}
      </div>
    </div>
  );
}
