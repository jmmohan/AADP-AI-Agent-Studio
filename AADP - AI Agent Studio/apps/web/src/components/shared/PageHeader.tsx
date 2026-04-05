import React from "react";
import { Plus } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    color?: string;
    icon?: React.ReactNode;
  };
}

export default function PageHeader({
  title,
  description,
  action,
}: PageHeaderProps) {
  const btnColor = action?.color ?? "#7F77DD";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 24,
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 20,
            fontWeight: 600,
            color: "#18181B",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: "4px 0 0",
            fontSize: 13,
            color: "#71717A",
          }}
        >
          {description}
        </p>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: btnColor,
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          {action.icon ?? <Plus size={14} />}
          {action.label}
        </button>
      )}
    </div>
  );
}
