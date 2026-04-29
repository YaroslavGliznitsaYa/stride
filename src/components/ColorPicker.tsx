"use client";

import { useTransition } from "react";
import { setProjectColorAction } from "../app/actions";
import { COLOR_KEYS, PROJECT_COLORS } from "../lib/colors";

export function ColorPicker({
  projectId,
  current,
}: {
  projectId: number;
  current: string;
}) {
  const [pending, startTransition] = useTransition();

  const pick = (color: string) => {
    if (color === current) return;
    const fd = new FormData();
    fd.append("id", String(projectId));
    fd.append("color", color);
    startTransition(() => setProjectColorAction(fd));
  };

  return (
    <div
      className="flex items-center gap-1.5 p-1 rounded-lg"
      style={{
        background: "var(--surface-2)",
        border: "1px solid var(--line)",
        opacity: pending ? 0.5 : 1,
      }}
    >
      {COLOR_KEYS.map((k) => {
        const c = PROJECT_COLORS[k];
        const active = current === k;
        return (
          <button
            key={k}
            type="button"
            onClick={() => pick(k)}
            disabled={pending}
            aria-label={`Цвет ${c.label}`}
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
  );
}
