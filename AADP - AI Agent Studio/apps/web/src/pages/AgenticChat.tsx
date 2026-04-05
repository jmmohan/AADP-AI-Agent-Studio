import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Send,
  Bot,
  Code2,
  FileText,
  Network,
  TestTube,
  GitPullRequest,
  Rocket,
  Activity,
  User,
} from "lucide-react";
import AgentIcon from "../components/shared/AgentIcon.js";
import {
  useChatThreads,
  useChatThread,
  useCreateThread,
  useSendMessage,
} from "../hooks/useChat.js";
import {
  CHAT_THREADS,
  CHAT_MESSAGES,
  AGENTS,
} from "../lib/mockData.js";
import { formatRelativeTime } from "../lib/utils.js";
import { toast } from "sonner";

type Thread = typeof CHAT_THREADS[0];
type Message = typeof CHAT_MESSAGES[0];
type Agent = typeof AGENTS[0];

function ThreadItem({
  thread,
  active,
  onClick,
}: {
  thread: Thread;
  active: boolean;
  onClick: () => void;
}) {
  const agent = AGENTS.find((a) => a.slug === thread.agentSlug);
  return (
    <div
      onClick={onClick}
      style={{
        padding: "10px 12px",
        cursor: "pointer",
        borderRadius: 6,
        background: active ? "#27272A" : "transparent",
        marginBottom: 2,
        transition: "background 0.1s",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {agent && (
            <AgentIcon
              name={agent.icon}
              color={agent.color}
              size={11}
              bgOpacity={0}
            />
          )}
          <span
            style={{
              fontSize: 12,
              fontWeight: 500,
              color: active ? "#FAFAFA" : "#D4D4D8",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 150,
            }}
          >
            {thread.title}
          </span>
        </div>
        <span style={{ fontSize: 10, color: "#71717A", flexShrink: 0 }}>
          {formatRelativeTime(thread.timestamp)}
        </span>
      </div>
      <p
        style={{
          margin: 0,
          fontSize: 11,
          color: "#71717A",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {thread.lastMessage}
      </p>
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isUser ? "row-reverse" : "row",
        alignItems: "flex-start",
        gap: 8,
        marginBottom: 14,
      }}
    >
      {/* Avatar */}
      {isUser ? (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "#7F77DD",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <User size={14} color="#fff" />
        </div>
      ) : (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: msg.agentColor ?? "#1D9E75",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <AgentIcon
            name={msg.agentIcon ?? "Bot"}
            color="#fff"
            size={12}
            bgOpacity={0}
          />
        </div>
      )}

      <div
        style={{
          maxWidth: "76%",
        }}
      >
        {/* Agent name label */}
        {!isUser && msg.agentName && (
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: msg.agentColor ?? "#1D9E75",
              marginBottom: 4,
              letterSpacing: "0.02em",
            }}
          >
            {msg.agentName}
          </div>
        )}

        {/* Bubble */}
        <div
          style={{
            background: isUser ? "#18181B" : "#fff",
            color: isUser ? "#FAFAFA" : "#18181B",
            border: isUser ? "none" : "0.5px solid #E4E4E7",
            borderRadius: isUser
              ? "12px 12px 3px 12px"
              : "12px 12px 12px 3px",
            padding: "10px 13px",
            fontSize: 13,
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
          }}
        >
          {msg.content}
        </div>
        <div
          style={{
            fontSize: 10,
            color: "#A1A1AA",
            marginTop: 3,
            textAlign: isUser ? "right" : "left",
          }}
        >
          {formatRelativeTime(msg.timestamp)}
        </div>
      </div>
    </div>
  );
}

export default function AgenticChat() {
  const [activeThreadId, setActiveThreadId] = useState(CHAT_THREADS[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [selectedAgent, setSelectedAgent] = useState<string>("code-agent");
  const [localMessages, setLocalMessages] = useState<Message[]>(CHAT_MESSAGES);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: threads = CHAT_THREADS } = useChatThreads();
  const sendMessageMutation = useSendMessage();

  const currentMessages = localMessages.filter(
    (m) => m.threadId === activeThreadId
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages.length]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");

    const agent = AGENTS.find((a) => a.slug === selectedAgent);

    // Optimistically add user message
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      threadId: activeThreadId,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    setLocalMessages((prev) => [...prev, userMsg]);

    // Simulate agent response
    setTimeout(() => {
      const agentMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        threadId: activeThreadId,
        role: "agent",
        agentName: agent?.name ?? "Agent",
        agentColor: agent?.color ?? "#7F77DD",
        agentIcon: agent?.icon ?? "Bot",
        content: `I'm processing your request: "${text.substring(0, 60)}${text.length > 60 ? "..." : ""}"\n\nThis is a demo response. Connect the backend API to enable real AI responses.`,
        timestamp: new Date().toISOString(),
      };
      setLocalMessages((prev) => [...prev, agentMsg]);
    }, 800);
  };

  return (
    <div
      style={{
        display: "flex",
        height: "calc(100vh - 112px)",
        background: "#fff",
        border: "0.5px solid #E4E4E7",
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      {/* Thread list */}
      <div
        style={{
          width: 280,
          minWidth: 280,
          background: "#18181B",
          borderRight: "0.5px solid #27272A",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 12px",
            borderBottom: "0.5px solid #27272A",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#FAFAFA",
            }}
          >
            Conversations
          </span>
          <button
            onClick={() => toast.info("New thread coming soon")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 8px",
              background: "#27272A",
              color: "#A1A1AA",
              border: "0.5px solid #3F3F46",
              borderRadius: 5,
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            <Plus size={11} />
            New chat
          </button>
        </div>

        {/* Thread list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 8px" }}>
          {(threads as Thread[]).map((thread) => (
            <ThreadItem
              key={thread.id}
              thread={thread}
              active={thread.id === activeThreadId}
              onClick={() => setActiveThreadId(thread.id)}
            />
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "#FAFAFA",
        }}
      >
        {/* Chat header */}
        <div
          style={{
            padding: "12px 18px",
            borderBottom: "0.5px solid #E4E4E7",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#18181B",
              }}
            >
              {(threads as Thread[]).find((t) => t.id === activeThreadId)
                ?.title ?? "Chat"}
            </div>
            <div style={{ fontSize: 11, color: "#71717A" }}>
              Powered by {AGENTS.find((a) => a.slug === selectedAgent)?.name ?? "AI Agent"}
            </div>
          </div>

          {/* Agent selector */}
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent((e.target as HTMLSelectElement).value)}
            style={{
              padding: "5px 10px",
              border: "0.5px solid #E4E4E7",
              borderRadius: 6,
              fontSize: 12,
              color: "#374151",
              background: "#fff",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {AGENTS.filter((a) => a.status !== "idle").map((agent) => (
              <option key={agent.slug} value={agent.slug}>
                {agent.name}
              </option>
            ))}
          </select>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 20px",
          }}
        >
          {currentMessages.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "#A1A1AA",
              }}
            >
              <Bot size={32} color="#D4D4D8" />
              <p style={{ margin: "12px 0 4px", fontSize: 14, color: "#71717A", fontWeight: 500 }}>
                Start a conversation
              </p>
              <p style={{ margin: 0, fontSize: 12, color: "#A1A1AA" }}>
                Ask an agent to help with your delivery tasks
              </p>
            </div>
          ) : (
            currentMessages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          style={{
            padding: "12px 16px",
            borderTop: "0.5px solid #E4E4E7",
            background: "#fff",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-end",
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput((e.target as HTMLTextAreaElement).value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message the agent... (Enter to send, Shift+Enter for newline)"
              rows={2}
              style={{
                flex: 1,
                padding: "9px 12px",
                border: "0.5px solid #E4E4E7",
                borderRadius: 8,
                fontSize: 13,
                color: "#18181B",
                background: "#FAFAFA",
                outline: "none",
                resize: "none",
                fontFamily: "inherit",
                lineHeight: 1.5,
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: input.trim() ? "#7F77DD" : "#E4E4E7",
                color: input.trim() ? "#fff" : "#A1A1AA",
                border: "none",
                cursor: input.trim() ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 0.15s",
              }}
            >
              <Send size={15} />
            </button>
          </div>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 10,
              color: "#A1A1AA",
            }}
          >
            Press Enter to send &middot; Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
