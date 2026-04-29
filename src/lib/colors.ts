export type ProjectColor = "blue" | "green" | "purple" | "amber" | "pink" | "cyan";

export const PROJECT_COLORS: Record<ProjectColor, { hex: string; soft: string; glow: string; label: string }> = {
  blue: { hex: "#3b82f6", soft: "rgba(59,130,246,0.12)", glow: "rgba(59,130,246,0.28)", label: "blue" },
  green: { hex: "#22c55e", soft: "rgba(34,197,94,0.12)", glow: "rgba(34,197,94,0.28)", label: "green" },
  purple: { hex: "#a855f7", soft: "rgba(168,85,247,0.12)", glow: "rgba(168,85,247,0.28)", label: "purple" },
  amber: { hex: "#f59e0b", soft: "rgba(245,158,11,0.12)", glow: "rgba(245,158,11,0.28)", label: "amber" },
  pink: { hex: "#ec4899", soft: "rgba(236,72,153,0.12)", glow: "rgba(236,72,153,0.28)", label: "pink" },
  cyan: { hex: "#06b6d4", soft: "rgba(6,182,212,0.12)", glow: "rgba(6,182,212,0.28)", label: "cyan" },
};

export const COLOR_KEYS = Object.keys(PROJECT_COLORS) as ProjectColor[];

export function colorOf(name: string | null | undefined): ProjectColor {
  if (name && (name in PROJECT_COLORS)) return name as ProjectColor;
  return "blue";
}

export function colorVars(name: string | null | undefined) {
  return PROJECT_COLORS[colorOf(name)];
}

export const PRIORITY_LABELS: Record<number, string> = {
  0: "—",
  1: "P1",
  2: "P2",
  3: "P3",
};

export const PRIORITY_COLORS: Record<number, string> = {
  0: "var(--muted)",
  1: "#ef4444",
  2: "#f59e0b",
  3: "#6b7280",
};
