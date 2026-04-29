"use client";

import { useTransition } from "react";
import {
  rollToTodayAction,
  toggleTodayAction,
} from "../app/actions";
import type { TaskWithProject } from "../lib/types";
import { colorVars } from "../lib/colors";

export function YesterdayPlate({ tasks }: { tasks: TaskWithProject[] }) {
  const [pending, startTransition] = useTransition();

  if (tasks.length === 0) return null;

  const moveAll = () => {
    startTransition(() => {
      tasks.forEach((t) => {
        const fd = new FormData();
        fd.append("id", String(t.id));
        fd.append("project_id", String(t.project_id));
        rollToTodayAction(fd);
      });
    });
  };

  return (
    <div
      className="card fade-in mb-8"
      style={{
        background:
          "linear-gradient(180deg, color-mix(in srgb, var(--warn) 8%, transparent), transparent 60%), var(--surface)",
        borderColor: "color-mix(in srgb, var(--warn) 35%, var(--line))",
      }}
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--warn)",
              boxShadow: "0 0 0 3px rgba(245,158,11,0.25)",
            }}
          />
          <div>
            <div
              className="mono text-[10px] uppercase tracking-[0.18em]"
              style={{ color: "var(--muted)" }}
            >
              carryover
            </div>
            <div className="text-[16px] font-semibold mt-0.5">
              Вчерашние невыполненные · {tasks.length}
            </div>
          </div>
        </div>
        <button onClick={moveAll} disabled={pending} className="btn-ghost">
          → перенести всё в сегодня
        </button>
      </div>

      <div className="flex flex-col gap-1 mt-3">
        {tasks.map((t) => (
          <YesterdayRow key={t.id} task={t} />
        ))}
      </div>
    </div>
  );
}

function YesterdayRow({ task }: { task: TaskWithProject }) {
  const [pending, startTransition] = useTransition();
  const c = colorVars(task.project_color);

  const move = () => {
    const fd = new FormData();
    fd.append("id", String(task.id));
    fd.append("project_id", String(task.project_id));
    startTransition(() => rollToTodayAction(fd));
  };

  const drop = () => {
    const fd = new FormData();
    fd.append("id", String(task.id));
    fd.append("project_id", String(task.project_id));
    fd.append("on", "0");
    startTransition(() => toggleTodayAction(fd));
  };

  return (
    <div
      className="task-row"
      style={pending ? { opacity: 0.5 } : undefined}
    >
      <span
        aria-hidden
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: c.hex,
          flexShrink: 0,
        }}
      />
      <span
        className="mono"
        style={{
          fontSize: 10,
          letterSpacing: "0.06em",
          color: "var(--muted)",
          flexShrink: 0,
          textTransform: "uppercase",
        }}
      >
        {task.project_name}
      </span>
      <span className="task-title">{task.title}</span>
      {task.today_date ? (
        <span
          className="mono"
          style={{
            fontSize: 10,
            color: "var(--muted-2)",
            letterSpacing: "0.04em",
          }}
        >
          {task.today_date}
        </span>
      ) : null}
      <button
        type="button"
        onClick={move}
        disabled={pending}
        className="btn-ghost"
        style={{ padding: "6px 10px", fontSize: 10 }}
      >
        → today
      </button>
      <button
        type="button"
        onClick={drop}
        disabled={pending}
        className="btn-icon"
        aria-label="Снять флаг"
        title="Убрать из плана"
      >
        ×
      </button>
    </div>
  );
}
