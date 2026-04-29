"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createTaskAction } from "../app/actions";

const WEIGHT_PRESETS = [5, 10, 20, 30, 50];

export function NewTaskForm({ projectId }: { projectId: number }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [weight, setWeight] = useState("");
  const [priority, setPriority] = useState<0 | 1 | 2 | 3>(0);
  const [forToday, setForToday] = useState(true);
  const [showPresets, setShowPresets] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const reset = () => {
    setTitle("");
    setWeight("");
    setPriority(0);
    setShowPresets(false);
  };

  return (
    <div className="rounded-lg border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
      <form
        ref={formRef}
        action={(fd) => {
          fd.set("priority", String(priority));
          if (forToday) fd.set("for_today", "1");
          startTransition(() => {
            createTaskAction(fd);
            reset();
          });
        }}
        className="flex items-center gap-3 px-3 py-3"
      >
        <input type="hidden" name="project_id" value={projectId} />
        <span
          aria-hidden
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            border: "1px dashed var(--line-strong)",
            flexShrink: 0,
          }}
        />

        <button
          type="button"
          onClick={() => setPriority(((priority + 1) % 4) as 0 | 1 | 2 | 3)}
          className="mono"
          title="Приоритет (клик — следующий)"
          style={{
            fontSize: 10,
            letterSpacing: "0.04em",
            fontWeight: 600,
            padding: "3px 7px",
            borderRadius: 4,
            background: priority === 0 ? "transparent" : "var(--accent-soft)",
            color: priority === 0 ? "var(--muted-2)" : "var(--accent-2)",
            border: priority === 0 ? "1px dashed var(--line-strong)" : "1px solid var(--accent)",
            cursor: "pointer",
            minWidth: 26,
            textAlign: "center",
          }}
        >
          {priority === 0 ? "—" : `P${priority}`}
        </button>

        <input
          ref={inputRef}
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Добавить задачу… (нажми N чтобы фокус сюда)"
          required
          maxLength={140}
          className="input-bare task-title"
        />

        <input
          name="weight"
          value={weight}
          onChange={(e) => setWeight(e.target.value.replace(/\D/g, "").slice(0, 3))}
          onFocus={() => setShowPresets(true)}
          onBlur={() => setTimeout(() => setShowPresets(false), 150)}
          placeholder="w%"
          className="input-weight"
        />

        <button
          type="button"
          onClick={() => setForToday((v) => !v)}
          className="btn-icon"
          aria-label="В план на сегодня"
          title={forToday ? "Будет в плане на сегодня" : "Без флага сегодня"}
          style={{ color: forToday ? "var(--accent)" : "var(--muted)" }}
        >
          {forToday ? "★" : "☆"}
        </button>

        <button type="submit" disabled={pending || !title.trim()} className="btn-ghost">
          + add
        </button>
      </form>

      {showPresets ? (
        <div
          className="px-3 pb-3 flex items-center gap-2"
          style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}
        >
          <span
            className="mono"
            style={{
              fontSize: 10,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "var(--muted)",
            }}
          >
            weight
          </span>
          {WEIGHT_PRESETS.map((w) => (
            <button
              key={w}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setWeight(String(w));
              }}
              className="mono"
              style={{
                fontSize: 10,
                padding: "4px 8px",
                borderRadius: 4,
                background: weight === String(w) ? "var(--accent-soft)" : "transparent",
                color: weight === String(w) ? "var(--accent-2)" : "var(--ink-dim)",
                border: "1px solid var(--line)",
                cursor: "pointer",
              }}
            >
              {w}%
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setWeight("");
            }}
            className="mono"
            style={{
              fontSize: 10,
              padding: "4px 8px",
              borderRadius: 4,
              background: "transparent",
              color: "var(--muted)",
              border: "1px dashed var(--line)",
              cursor: "pointer",
            }}
          >
            base
          </button>
        </div>
      ) : null}
    </div>
  );
}
