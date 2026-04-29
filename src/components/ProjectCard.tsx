import Link from "next/link";
import type { ProjectWithProgress } from "../lib/types";
import { colorVars } from "../lib/colors";
import { Sparkline } from "./Sparkline";

export function ProjectCard({ project }: { project: ProjectWithProgress }) {
  const isCompleted = project.is_completed === 1;
  const c = colorVars(project.color);

  return (
    <Link
      href={`/projects/${project.id}`}
      className="card card-hover block fade-in no-underline relative overflow-hidden"
      style={{
        ...(isCompleted ? { opacity: 0.65 } : {}),
        background: `linear-gradient(180deg, ${c.soft}, transparent 40%), var(--surface)`,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 3,
          background: c.hex,
          opacity: isCompleted ? 0.4 : 1,
        }}
      />

      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: c.hex,
                boxShadow: isCompleted ? "none" : `0 0 0 3px ${c.glow}`,
                flexShrink: 0,
              }}
            />
            <span
              className="mono text-[10px] uppercase tracking-[0.16em]"
              style={{ color: "var(--muted)" }}
            >
              {String(project.id).padStart(2, "0")}
            </span>
            {project.icon ? (
              <span
                className="mono"
                style={{
                  fontSize: 11,
                  color: c.hex,
                  fontWeight: 600,
                  marginLeft: 4,
                }}
              >
                {project.icon}
              </span>
            ) : null}
          </div>
          <div
            className="text-[18px] font-semibold leading-tight tracking-tight truncate"
            style={{ color: "var(--ink)" }}
          >
            {project.name}
          </div>
          <div
            className="mono text-[10px] uppercase tracking-[0.18em] mt-2 flex items-center gap-2"
            style={{ color: "var(--muted)" }}
          >
            <span>
              {project.done_tasks} / {project.total_tasks} tasks
            </span>
            <span style={{ color: "var(--muted-2)" }}>·</span>
            <Sparkline values={project.spark} color={c.hex} width={62} height={14} />
          </div>
        </div>

        {isCompleted ? (
          <span className="tag tag-done">done</span>
        ) : (
          <div className="text-right">
            <div
              className="tabular text-[26px] font-semibold leading-none"
              style={{
                color: project.progress > 0 ? "var(--ink)" : "var(--muted-2)",
              }}
            >
              {project.progress}
              <span style={{ fontSize: 12, color: "var(--muted)" }}>%</span>
            </div>
          </div>
        )}
      </div>
      <div className="bar">
        <div
          className="bar-fill"
          style={{
            width: `${project.progress}%`,
            background: isCompleted
              ? "var(--muted-2)"
              : `linear-gradient(90deg, ${c.hex}, color-mix(in srgb, ${c.hex} 70%, white))`,
            boxShadow: isCompleted ? "none" : `0 0 12px -2px ${c.glow}`,
          }}
        />
      </div>
    </Link>
  );
}
