"use client";

import { useState } from "react";
import type { Task } from "../lib/types";
import { TaskRow } from "./TaskRow";

type Filter = "all" | "open" | "done" | "today";

export function FilterTabs({ tasks }: { tasks: Task[] }) {
  const [filter, setFilter] = useState<Filter>("open");

  const counts = {
    all: tasks.length,
    open: tasks.filter((t) => !t.is_done).length,
    done: tasks.filter((t) => t.is_done).length,
    today: tasks.filter((t) => t.is_today === 1).length,
  };

  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "open") return !t.is_done;
    if (filter === "done") return !!t.is_done;
    if (filter === "today") return t.is_today === 1;
    return true;
  });

  return (
    <div>
      <div
        className="flex items-center gap-1 mb-3 p-1 rounded-lg"
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--line)",
          width: "fit-content",
        }}
      >
        {(["open", "today", "done", "all"] as Filter[]).map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "6px 12px",
                borderRadius: 6,
                background: active ? "var(--surface)" : "transparent",
                color: active ? "var(--ink)" : "var(--muted)",
                border: active ? "1px solid var(--line)" : "1px solid transparent",
                cursor: "pointer",
                transition: "all 0.16s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {f}
              <span
                style={{
                  fontSize: 10,
                  color: active ? "var(--accent)" : "var(--muted-2)",
                }}
              >
                {counts[f]}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          className="mono text-[11px] uppercase tracking-[0.16em] py-6 text-center"
          style={{ color: "var(--muted)" }}
        >
          ничего нет в этой выборке
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {filtered.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </div>
      )}
    </div>
  );
}
