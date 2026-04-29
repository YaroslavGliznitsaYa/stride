import type { TaskWithProject } from "../lib/types";
import { TaskRow } from "./TaskRow";

export function TodayList({ tasks }: { tasks: TaskWithProject[] }) {
  if (tasks.length === 0) {
    return (
      <div className="empty">
        <div className="text-[16px] mb-1" style={{ color: "var(--ink)" }}>
          На сегодня пока ничего не запланировано
        </div>
        <p className="mono text-[10px] uppercase tracking-[0.18em]">
          открой проект и помечай задачи звёздочкой ★
        </p>
      </div>
    );
  }

  const open = tasks.filter((t) => t.is_done === 0);
  const done = tasks.filter((t) => t.is_done === 1);

  return (
    <div className="card" style={{ padding: "16px 14px" }}>
      <div className="flex flex-col gap-1">
        {open.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            showProject
            projectName={t.project_name}
            projectColor={
              {
                blue: "#3b82f6",
                green: "#22c55e",
                purple: "#a855f7",
                amber: "#f59e0b",
                pink: "#ec4899",
                cyan: "#06b6d4",
              }[t.project_color] || "#3b82f6"
            }
          />
        ))}
        {done.length > 0 ? (
          <>
            <div
              className="mono text-[10px] uppercase tracking-[0.18em] px-3 mt-3 mb-1"
              style={{ color: "var(--muted)" }}
            >
              done · {done.length}
            </div>
            {done.map((t) => (
              <TaskRow
                key={t.id}
                task={t}
                showProject
                projectName={t.project_name}
                projectColor={
                  {
                    blue: "#3b82f6",
                    green: "#22c55e",
                    purple: "#a855f7",
                    amber: "#f59e0b",
                    pink: "#ec4899",
                    cyan: "#06b6d4",
                  }[t.project_color] || "#3b82f6"
                }
              />
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}
