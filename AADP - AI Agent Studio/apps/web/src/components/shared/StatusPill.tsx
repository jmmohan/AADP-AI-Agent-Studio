import React from "react";

const STATUS_MAP: Record<
  string,
  { bg: string; text: string; dot: string; label?: string }
> = {
  active: { bg: "#DCFCE7", text: "#166534", dot: "#16A34A" },
  connected: { bg: "#DCFCE7", text: "#166534", dot: "#16A34A" },
  completed: { bg: "#DCFCE7", text: "#166534", dot: "#16A34A" },
  running: { bg: "#DBEAFE", text: "#1E40AF", dot: "#2563EB" },
  idle: { bg: "#F3F4F6", text: "#6B7280", dot: "#9CA3AF" },
  pending: { bg: "#F3F4F6", text: "#6B7280", dot: "#9CA3AF" },
  disconnected: { bg: "#FEE2E2", text: "#991B1B", dot: "#DC2626" },
  failed: { bg: "#FEE2E2", text: "#991B1B", dot: "#DC2626" },
  paused: { bg: "#FEF3C7", text: "#92400E", dot: "#D97706" },
  warning: { bg: "#FEF3C7", text: "#92400E", dot: "#D97706" },
};

interface StatusPillProps {
  status: string;
  showDot?: boolean;
}

export default function StatusPill({
  status,
  showDot = true,
}: StatusPillProps) {
  const config = STATUS_MAP[status.toLowerCase()] ?? {
    bg: "#F3F4F6",
    text: "#6B7280",
    dot: "#9CA3AF",
  };

  return (
    <span
      style={{
        backgroundColor: config.bg,
        color: config.text,
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        borderRadius: "9999px",
        padding: "2px 10px",
        fontSize: "11px",
        fontWeight: 500,
        lineHeight: "18px",
        whiteSpace: "nowrap",
      }}
    >
      {showDot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: config.dot,
            flexShrink: 0,
          }}
        />
      )}
      {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
    </span>
  );
}
