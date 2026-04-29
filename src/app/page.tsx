import Link from "next/link";
import {
  listProjects,
  getTodayStats,
  listTodayTasks,
  listYesterdayCarry,
} from "../lib/db";
import { DayMeter } from "../components/DayMeter";
import { ProjectCard } from "../components/ProjectCard";
import { NewProjectForm } from "../components/NewProjectForm";
import { TodayList } from "../components/TodayList";
import { YesterdayPlate } from "../components/YesterdayPlate";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await listProjects();
  const stats = await getTodayStats();
  const todayTasks = await listTodayTasks();
  const yesterday = await listYesterdayCarry();

  const active = projects.filter((p) => p.is_completed === 0);
  const archived = projects.filter((p) => p.is_completed === 1);

  const today = new Date();
  const dateLine = today.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const isoDate = today.toISOString().slice(0, 10);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 md:py-14">
      <section className="mb-10 md:mb-14">
        <div
          className="flex items-center gap-3 mb-5 mono text-[11px] uppercase tracking-[0.18em]"
          style={{ color: "var(--muted)" }}
        >
          <span className="status-dot" />
          <span style={{ color: "var(--ink-dim)" }}>{isoDate}</span>
          <span style={{ color: "var(--muted-2)" }}>·</span>
          <span>{dateLine}</span>
          <span style={{ color: "var(--muted-2)" }}>·</span>
          <Link
            href="/stats"
            className="hover:text-[var(--accent)] transition-colors"
          >
            stats →
          </Link>
        </div>
        <h1 className="text-[clamp(34px,5.5vw,64px)] leading-[1.02] tracking-tight font-semibold max-w-4xl">
          Today
        </h1>
      </section>

      <section className="mb-10">
        <DayMeter percent={stats.percent} done={stats.done} total={stats.total} />
      </section>

      <YesterdayPlate tasks={yesterday} />

      <section className="mb-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <div className="eyebrow mb-2">today plan</div>
            <h2 className="text-[20px] md:text-[24px] tracking-tight font-semibold tabular">
              {todayTasks.length === 0
                ? "Пусто"
                : `${stats.done} / ${stats.total} задач`}
            </h2>
          </div>
          <span
            className="mono text-[10px] uppercase tracking-[0.16em] hidden md:inline-block"
            style={{ color: "var(--muted)" }}
          >
            press · n · to add task on a project page
          </span>
        </div>
        <TodayList tasks={todayTasks} />
      </section>

      <section className="mb-10">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="eyebrow mb-2">projects</div>
            <h2 className="text-[24px] md:text-[28px] tracking-tight font-semibold tabular">
              {active.length === 0
                ? "Пока пусто"
                : `${String(active.length).padStart(2, "0")} активных направлений`}
            </h2>
          </div>
          <span
            className="mono text-[10px] uppercase tracking-[0.16em] hidden md:inline-block"
            style={{ color: "var(--muted)" }}
          >
            ⌘K · быстрый переход
          </span>
        </div>

        {active.length === 0 && archived.length === 0 ? (
          <div className="empty mb-6">
            <div className="text-[18px] mb-1" style={{ color: "var(--ink)" }}>
              Создай свой первый проект
            </div>
            <p className="mono text-[10px] uppercase tracking-[0.18em]">
              область → задачи → прогресс
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {active.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
          <NewProjectForm />
        </div>
      </section>

      {archived.length > 0 ? (
        <section>
          <div className="mb-5">
            <div className="eyebrow mb-2">archive</div>
            <h2
              className="text-[20px] tracking-tight font-semibold"
              style={{ color: "var(--ink-dim)" }}
            >
              завершённые проекты
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {archived.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
