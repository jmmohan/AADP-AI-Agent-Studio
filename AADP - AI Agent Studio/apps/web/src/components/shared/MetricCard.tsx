import React from "react";

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon?: React.ReactNode;
}

export default function MetricCard({
  label,
  value,
  sub,
  color = "#18181B",
  icon,
}: MetricCardProps) {
  return (
    <div
      style={{
        background: "#F9FAFB",
        border: "0.5px solid #E4E4E7",
        borderRadius: 10,
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{ fontSize: 12, color: "#71717A", fontWeight: 500 }}
        >
          {label}
        </span>
        {icon && (
          <span style={{ color: "#A1A1AA" }}>{icon}</span>
        )}
      </div>
      <span
        style={{
          fontSize: 22,
          fontWeight: 600,
          color,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </span>
      {sub && (
        <span style={{ fontSize: 11, color: "#A1A1AA" }}>{sub}</span>
      )}
    </div>
  );
}
