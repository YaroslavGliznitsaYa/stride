import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProject,
  listProjectTasks,
  getProjectProgress,
} from "../../../lib/db";
import { NewTaskForm } from "../../../components/NewTaskForm";
import { ProjectActions } from "../../../components/ProjectActions";
import { FilterTabs } from "../../../components/FilterTabs";
import { colorVars } from "../../../lib/colors";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const projectId = Number(id);
  const project = await getProject(projectId);
  if (!project) notFound();

  const tasks = await listProjectTasks(projectId);
  const progress = await getProjectProgress(projectId);
  const isCompleted = project.is_completed === 1;
  const c = colorVars(project.color);

  const done = tasks.filter((t) => t.is_done).length;

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-8 md:py-12">
      <Link
        href="/"
        className="mono text-[11px] uppercase tracking-[0.18em] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-2"
        style={{ color: "var(--muted)" }}
      >
        ← projects
      </Link>

      <header className="mt-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-3">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: c.hex,
                boxShadow: `0 0 0 3px ${c.glow}`,
              }}
            />
            <span
              className="mono text-[11px] uppercase tracking-[0.18em]"
              style={{ color: "var(--muted)" }}
            >
              project · #{String(project.id).padStart(2, "0")}
            </span>
            {project.icon ? (
              <span
                className="mono"
                style={{
                  fontSize: 12,
                  color: c.hex,
                  fontWeight: 600,
                }}
              >
                {project.icon}
              </span>
            ) : null}
            {isCompleted ? <span className="tag tag-done">completed</span> : null}
          </div>
          <h1 className="text-[clamp(28px,4.5vw,48px)] leading-[1.05] tracking-tight font-semibold break-words">
            {project.name}
          </h1>
          <div
            className="mt-3 mono text-[11px] uppercase tracking-[0.18em]"
            style={{ color: "var(--muted)" }}
          >
            {done} / {tasks.length} tasks completed
          </div>
        </div>

        <div className="flex items-end gap-2 shrink-0">
          <span
            className="tabular font-semibold leading-none text-[clamp(48px,7vw,76px)]"
            style={{
              color: progress > 0 ? c.hex : "var(--muted-2)",
              textShadow: progress > 0 ? `0 0 30px ${c.glow}` : "none",
            }}
          >
            {progress}
          </span>
          <span
            className="mono leading-none mb-2"
            style={{ color: "var(--muted)", fontSize: 16 }}
          >
            %
          </span>
        </div>
      </header>

      <div className="mb-8">
        <div className="bar" style={{ height: 6 }}>
          <div
            className="bar-fill"
            style={{
              width: `${progress}%`,
              background: isCompleted
                ? "var(--muted-2)"
                : `linear-gradient(90deg, ${c.hex}, color-mix(in srgb, ${c.hex} 70%, white))`,
              boxShadow: isCompleted ? "none" : `0 0 12px -2px ${c.glow}`,
            }}
          />
        </div>
      </div>

      <section className="mb-6">
        <ProjectActions project={project} />
      </section>

      {!isCompleted ? (
        <section className="mb-5">
          <NewTaskForm projectId={projectId} />
        </section>
      ) : null}

      <section className="mt-2">
        {tasks.length === 0 ? (
          <div className="empty mt-6">
            <div className="text-[16px] mb-1" style={{ color: "var(--ink)" }}>
              В этом проекте пока нет задач
            </div>
            <p className="mono text-[10px] uppercase tracking-[0.18em]">
              нажми N или используй форму выше
            </p>
          </div>
        ) : (
          <FilterTabs tasks={tasks} />
        )}
      </section>

      <p
        className="mt-12 mono text-[10px] uppercase tracking-[0.18em] max-w-md"
        style={{ color: "var(--muted)" }}
      >
        weighted tasks count by their weight · base tasks split the rest equally
      </p>
    </div>
  );
}
