import React from "react";
import {
  FileText,
  Network,
  Code2,
  TestTube,
  GitPullRequest,
  Rocket,
  Activity,
  Bot,
  Layers,
  Github,
  BookOpen,
  Bell,
  MessageSquare,
  BarChart2,
  Zap,
  Settings,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  FileText,
  Network,
  Code2,
  TestTube,
  GitPullRequest,
  Rocket,
  Activity,
  Bot,
  Layers,
  Github,
  BookOpen,
  Bell,
  MessageSquare,
  BarChart2,
  Zap,
  Settings,
};

interface AgentIconProps {
  name: string;
  color?: string;
  size?: number;
  bgOpacity?: number;
}

export default function AgentIcon({
  name,
  color = "#7F77DD",
  size = 20,
  bgOpacity = 0.12,
}: AgentIconProps) {
  const IconComponent = ICON_MAP[name] ?? Bot;
  const containerSize = Math.round(size * 1.8);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : "127, 119, 221";
  };

  return (
    <div
      style={{
        width: containerSize,
        height: containerSize,
        borderRadius: 8,
        background: `rgba(${hexToRgb(color)}, ${bgOpacity})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <IconComponent size={size} color={color} />
    </div>
  );
}
