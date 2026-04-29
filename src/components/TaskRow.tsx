"use client";

import { useState, useTransition } from "react";
import {
  toggleTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from "../app/actions";
import type { Task } from "../lib/types";
import { PriorityChip } from "./PriorityChip";
import { TodayStar } from "./TodayStar";

export function TaskRow({
  task,
  showProject,
  projectName,
  projectColor,
}: {
  task: Task;
  showProject?: boolean;
  projectName?: string;
  projectColor?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(task.title);
  const [weight, setWeight] = useState<string>(
    task.weight != null ? String(task.weight) : ""
  );

  const onToggle = () => {
    const fd = new FormData();
    fd.append("id", String(task.id));
    fd.append("project_id", String(task.project_id));
    startTransition(() => toggleTaskAction(fd));
  };

  const onDelete = () => {
    if (!confirm("Удалить задачу?")) return;
    const fd = new FormData();
    fd.append("id", String(task.id));
    fd.append("project_id", String(task.project_id));
    startTransition(() => deleteTaskAction(fd));
  };

  const onSave = () => {
    const fd = new FormData();
    fd.append("id", String(task.id));
    fd.append("project_id", String(task.project_id));
    fd.append("title", title);
    fd.append("weight", weight);
    startTransition(() => {
      updateTaskAction(fd);
      setEditing(false);
    });
  };

  return (
    <div
      className={`task-row ${task.is_done ? "done" : ""}`}
      style={pending ? { opacity: 0.5 } : undefined}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={task.is_done ? "Откатить задачу" : "Отметить выполненной"}
        className={`check-btn ${task.is_done ? "on" : ""}`}
      />

      <PriorityChip
        taskId={task.id}
        projectId={task.project_id}
        priority={task.priority}
      />

      {editing ? (
        <>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-bare task-title"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") onSave();
              if (e.key === "Escape") setEditing(false);
            }}
          />
          <input
            value={weight}
            onChange={(e) => setWeight(e.target.value.replace(/\D/g, "").slice(0, 3))}
            placeholder="w%"
            className="input-weight"
          />
          <button type="button" onClick={onSave} className="btn-icon" aria-label="Сохранить">
            ✓
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setTitle(task.title);
              setWeight(task.weight != null ? String(task.weight) : "");
            }}
            className="btn-icon"
            aria-label="Отмена"
          >
            ×
          </button>
        </>
      ) : (
        <>
          <span className="task-title">{task.title}</span>

          {showProject && projectName ? (
            <span
              className="mono"
              style={{
                fontSize: 10,
                letterSpacing: "0.06em",
                padding: "3px 7px",
                borderRadius: 4,
                background: "var(--surface-2)",
                color: "var(--ink-dim)",
                border: "1px solid var(--line)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: projectColor || "var(--muted)",
                }}
              />
              {projectName}
            </span>
          ) : null}

          {task.weight != null ? (
            <span className="tag tag-accent">w {task.weight}%</span>
          ) : null}

          <TodayStar
            taskId={task.id}
            projectId={task.project_id}
            on={task.is_today}
          />

          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn-icon"
            aria-label="Редактировать"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="btn-icon danger"
            aria-label="Удалить"
          >
            ×
          </button>
        </>
      )}
    </div>
  );
}
