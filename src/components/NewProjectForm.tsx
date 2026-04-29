"use client";

import { useRef, useState, useTransition } from "react";
import { createProjectAction } from "../app/actions";
import { COLOR_KEYS, PROJECT_COLORS } from "../lib/colors";

export function NewProjectForm() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [color, setColor] = useState<string>("blue");
  const ref = useRef<HTMLInputElement>(null);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setTimeout(() => ref.current?.focus(), 30);
        }}
        className="card dashed-card card-hover w-full text-left fade-in flex items-center justify-center"
        style={{ minHeight: 140 }}
      >
        <span className="mono text-[12px] uppercase tracking-[0.16em]">
          + new project
        </span>
      </button>
    );
  }

  return (
    <form
      action={(fd) => {
        fd.set("color", color);
        startTransition(() => createProjectAction(fd));
      }}
      className="card fade-in"
    >
      <div className="eyebrow mb-3">new project</div>
      <input
        ref={ref}
        name="name"
        placeholder="Например: Английский, Pet-project, Здоровье"
        required
        maxLength={80}
        className="input-line"
      />
      <div className="flex items-center gap-1.5 mt-3">
        <span
          className="mono mr-2"
          style={{
            fontSize: 10,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          color
        </span>
        {COLOR_KEYS.map((k) => {
          const c = PROJECT_COLORS[k];
          const active = color === k;
          return (
            <button
              type="button"
              key={k}
              onClick={() => setColor(k)}
              aria-label={c.label}
              title={c.label}
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                background: c.hex,
                border: active ? "2px solid var(--ink)" : "2px solid transparent",
                boxShadow: active ? `0 0 0 3px ${c.glow}` : "none",
                cursor: "pointer",
                transition: "all 0.16s ease",
                transform: active ? "scale(1.1)" : "scale(1)",
              }}
            />
          );
        })}
      </div>
      <div className="flex gap-2 mt-4">
        <button type="submit" disabled={pending} className="btn-primary">
          create →
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost">
          cancel
        </button>
      </div>
    </form>
  );
}
