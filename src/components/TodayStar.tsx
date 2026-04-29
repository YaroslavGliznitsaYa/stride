"use client";

import { useTransition } from "react";
import { toggleTodayAction } from "../app/actions";

export function TodayStar({
  taskId,
  projectId,
  on,
}: {
  taskId: number;
  projectId: number;
  on: 0 | 1;
}) {
  const [pending, startTransition] = useTransition();
  const isOn = on === 1;

  const click = () => {
    const fd = new FormData();
    fd.append("id", String(taskId));
    fd.append("project_id", String(projectId));
    fd.append("on", isOn ? "0" : "1");
    startTransition(() => toggleTodayAction(fd));
  };

  return (
    <button
      type="button"
      onClick={click}
      disabled={pending}
      className="btn-icon"
      aria-label={isOn ? "Убрать из сегодня" : "Добавить в сегодня"}
      title={isOn ? "В плане на сегодня — нажми, чтобы убрать" : "Добавить в план на сегодня"}
      style={{
        color: isOn ? "var(--accent)" : "var(--muted)",
        opacity: pending ? 0.5 : 1,
      }}
    >
      {isOn ? "★" : "☆"}
    </button>
  );
}
