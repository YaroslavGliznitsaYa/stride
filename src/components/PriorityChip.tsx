"use client";

import { useTransition } from "react";
import { setTaskPriorityAction } from "../app/actions";

const COLORS: Record<number, string> = {
  0: "var(--muted-2)",
  1: "#ef4444",
  2: "#f59e0b",
  3: "#6b7280",
};

export function PriorityChip({
  taskId,
  projectId,
  priority,
}: {
  taskId: number;
  projectId: number;
  priority: 0 | 1 | 2 | 3;
}) {
  const [pending, startTransition] = useTransition();
  const next = ((priority + 1) % 4) as 0 | 1 | 2 | 3;

  const cycle = () => {
    const fd = new FormData();
    fd.append("id", String(taskId));
    fd.append("project_id", String(projectId));
    fd.append("priority", String(next));
    startTransition(() => setTaskPriorityAction(fd));
  };

  return (
    <button
      type="button"
      onClick={cycle}
      disabled={pending}
      className="mono"
      title={`Приоритет: ${priority === 0 ? "нет" : "P" + priority}. Клик — следующий`}
      style={{
        fontSize: 10,
        letterSpacing: "0.04em",
        fontWeight: 600,
        padding: "3px 7px",
        borderRadius: 4,
        background: priority === 0 ? "transparent" : "color-mix(in srgb, " + COLORS[priority] + " 18%, transparent)",
        color: priority === 0 ? "var(--muted-2)" : COLORS[priority],
        border: priority === 0 ? "1px dashed var(--line-strong)" : "1px solid color-mix(in srgb, " + COLORS[priority] + " 40%, transparent)",
        cursor: "pointer",
        transition: "all 0.16s ease",
        opacity: pending ? 0.5 : 1,
        minWidth: 26,
        textAlign: "center",
      }}
    >
      {priority === 0 ? "—" : `P${priority}`}
    </button>
  );
}
