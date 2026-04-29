"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "../lib/types";
import { colorVars } from "../lib/colors";

type Cmd = {
  id: string;
  label: string;
  hint?: string;
  action: () => void;
  color?: string;
};

export function CommandPalette({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const commands: Cmd[] = useMemo(() => {
    const cmds: Cmd[] = [
      {
        id: "home",
        label: "К главной",
        hint: "Today / все проекты",
        action: () => router.push("/"),
      },
      {
        id: "stats",
        label: "Статистика",
        hint: "Общая сводка, streak, активность",
        action: () => router.push("/stats"),
      },
    ];
    projects.forEach((p) => {
      const c = colorVars(p.color);
      cmds.push({
        id: `p${p.id}`,
        label: p.name,
        hint: `Проект · #${String(p.id).padStart(2, "0")}`,
        action: () => router.push(`/projects/${p.id}` as `/projects/${string}`),
        color: c.hex,
      });
    });
    return cmds;
  }, [projects, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.hint?.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toLowerCase().includes("mac");
      const meta = isMac ? e.metaKey : e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => Math.min(filtered.length - 1, c + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const cmd = filtered[cursor];
        if (cmd) {
          cmd.action();
          setOpen(false);
          setQuery("");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, cursor]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
    if (!open) {
      setQuery("");
      setCursor(0);
    }
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "12vh",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(560px, 92vw)",
          background: "var(--surface)",
          border: "1px solid var(--line-strong)",
          borderRadius: 14,
          boxShadow: "0 20px 60px -10px rgba(0,0,0,0.6), 0 0 0 1px var(--line)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid var(--line)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            className="mono"
            style={{ color: "var(--muted)", fontSize: 13 }}
          >
            ⌘K
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Перейти к проекту, странице…"
            className="input-bare"
            style={{ fontSize: 16 }}
          />
        </div>
        <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
          {filtered.length === 0 ? (
            <div
              className="mono"
              style={{
                padding: "24px 16px",
                color: "var(--muted)",
                fontSize: 12,
                textAlign: "center",
                textTransform: "uppercase",
                letterSpacing: "0.16em",
              }}
            >
              ничего не найдено
            </div>
          ) : (
            filtered.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  c.action();
                  setOpen(false);
                  setQuery("");
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: i === cursor ? "var(--surface-2)" : "transparent",
                  border: "none",
                  borderLeft:
                    i === cursor
                      ? `2px solid ${c.color || "var(--accent)"}`
                      : "2px solid transparent",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                {c.color ? (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: c.color,
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <span
                    className="mono"
                    style={{
                      fontSize: 14,
                      color: "var(--muted)",
                      width: 8,
                      textAlign: "center",
                    }}
                  >
                    →
                  </span>
                )}
                <span style={{ flex: 1, fontSize: 14 }}>{c.label}</span>
                {c.hint ? (
                  <span
                    className="mono"
                    style={{
                      fontSize: 10,
                      color: "var(--muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                    }}
                  >
                    {c.hint}
                  </span>
                ) : null}
              </button>
            ))
          )}
        </div>
        <div
          style={{
            padding: "10px 16px",
            borderTop: "1px solid var(--line)",
            display: "flex",
            gap: 14,
            background: "var(--surface-2)",
          }}
          className="mono text-[10px] uppercase tracking-[0.16em]"
        >
          <span style={{ color: "var(--muted)" }}>↑↓ навигация</span>
          <span style={{ color: "var(--muted)" }}>↵ выбрать</span>
          <span style={{ color: "var(--muted)" }}>esc закрыть</span>
        </div>
      </div>
    </div>
  );
}
