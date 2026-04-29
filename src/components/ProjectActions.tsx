"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  renameProjectAction,
  completeProjectAction,
  reopenProjectAction,
  deleteProjectAction,
} from "../app/actions";
import type { Project } from "../lib/types";
import { ColorPicker } from "./ColorPicker";

export function ProjectActions({ project }: { project: Project }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const isCompleted = project.is_completed === 1;

  const onRename = () => {
    const fd = new FormData();
    fd.append("id", String(project.id));
    fd.append("name", name);
    startTransition(() => {
      renameProjectAction(fd);
      setEditing(false);
    });
  };

  const onComplete = () => {
    const fd = new FormData();
    fd.append("id", String(project.id));
    startTransition(() => completeProjectAction(fd));
  };

  const onReopen = () => {
    const fd = new FormData();
    fd.append("id", String(project.id));
    startTransition(() => reopenProjectAction(fd));
  };

  const onDelete = () => {
    if (!confirm(`Удалить проект "${project.name}" со всеми задачами?`)) return;
    const fd = new FormData();
    fd.append("id", String(project.id));
    startTransition(() => {
      deleteProjectAction(fd);
      router.push("/");
    });
  };

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      style={pending ? { opacity: 0.5 } : undefined}
    >
      {editing ? (
        <>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-line"
            style={{ maxWidth: 360 }}
            autoFocus
            maxLength={80}
            onKeyDown={(e) => {
              if (e.key === "Enter") onRename();
              if (e.key === "Escape") {
                setEditing(false);
                setName(project.name);
              }
            }}
          />
          <button onClick={onRename} className="btn-primary">
            save
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setName(project.name);
            }}
            className="btn-icon"
            aria-label="Отмена"
          >
            ×
          </button>
        </>
      ) : (
        <>
          <ColorPicker projectId={project.id} current={project.color} />
          <button onClick={() => setEditing(true)} className="btn-ghost">
            rename
          </button>
          {isCompleted ? (
            <button onClick={onReopen} className="btn-ghost">
              reopen
            </button>
          ) : (
            <button onClick={onComplete} className="btn-primary">
              complete ✓
            </button>
          )}
          <button
            onClick={onDelete}
            className="btn-icon danger"
            aria-label="Удалить"
            title="Удалить проект"
          >
            ⌫
          </button>
        </>
      )}
    </div>
  );
}
