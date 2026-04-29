import Link from "next/link";
import { getOverallStats, listProjects } from "../../lib/db";
import { colorVars } from "../../lib/colors";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const stats = await getOverallStats();
  const projects = await listProjects();
  const active = projects.filter((p) => !p.is_completed);

  const maxDay = Math.max(1, ...stats.last14.map((d) => d.done));

  const ranked = [...active].sort((a, b) => b.progress - a.progress);

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-10 md:py-14">
      <Link
        href="/"
        className="mono text-[11px] uppercase tracking-[0.18em] hover:text-[var(--accent)] transition-colors"
        style={{ color: "var(--muted)" }}
      >
        ← back
      </Link>

      <div className="mt-6 mb-10">
        <div className="eyebrow mb-3">overview</div>
        <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.02] tracking-tight font-semibold">
          Statistics
        </h1>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Stat label="streak" value={String(stats.streak)} suffix="дней" highlight />
        <Stat
          label="tasks done"
          value={String(stats.doneTasks)}
          suffix={`из ${stats.totalTasks}`}
        />
        <Stat
          label="completion"
          value={`${stats.completionRate}%`}
          suffix="всего"
        />
        <Stat
          label="projects"
          value={String(stats.activeProjects)}
          suffix={`+ ${stats.completedProjects} done`}
        />
      </section>

      <section className="mb-10">
        <div className="eyebrow mb-4">activity · last 14 days</div>
        <div
          className="card flex items-end gap-1.5"
          style={{ height: 180, padding: "20px 18px" }}
        >
          {stats.last14.map((d, i) => {
            const h = (d.done / maxDay) * 100;
            const isToday = i === stats.last14.length - 1;
            return (
              <div
                key={d.date}
                className="flex-1 flex flex-col justify-end items-center gap-2"
                style={{ height: "100%" }}
              >
                <span
                  className="mono tabular"
                  style={{
                    fontSize: 10,
                    color: d.done > 0 ? "var(--ink-dim)" : "var(--muted-2)",
                    fontWeight: 500,
                  }}
                >
                  {d.done || ""}
                </span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: 28,
                    height: `${Math.max(2, h)}%`,
                    minHeight: 4,
                    borderRadius: 4,
                    background:
                      d.done === 0
                        ? "var(--surface-3)"
                        : isToday
                          ? "linear-gradient(180deg, var(--accent-2), var(--accent))"
                          : "linear-gradient(180deg, var(--accent), color-mix(in srgb, var(--accent) 70%, transparent))",
                    boxShadow: d.done > 0 ? "0 0 12px -3px var(--accent-glow)" : "none",
                    transition: "all 0.4s ease",
                  }}
                />
                <span
                  className="mono tabular"
                  style={{
                    fontSize: 9,
                    color: isToday ? "var(--accent-2)" : "var(--muted)",
                    letterSpacing: "0.04em",
                  }}
                >
                  {d.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="eyebrow mb-4">projects · ranked</div>
        {ranked.length === 0 ? (
          <div className="empty">
            <p className="mono text-[10px] uppercase tracking-[0.18em]">
              нет активных проектов
            </p>
          </div>
        ) : (
          <div className="card" style={{ padding: "8px 6px" }}>
            {ranked.map((p, i) => {
              const c = colorVars(p.color);
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="flex items-center gap-4 px-4 py-3 rounded-lg no-underline"
                  style={{
                    transition: "background 0.16s ease",
                  }}
                >
                  <span
                    className="mono tabular"
                    style={{
                      fontSize: 12,
                      color: "var(--muted)",
                      width: 24,
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: c.hex,
                      boxShadow: `0 0 0 3px ${c.glow}`,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    className="flex-1 font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    {p.name}
                  </span>
                  <span
                    className="mono"
                    style={{ fontSize: 11, color: "var(--muted)" }}
                  >
                    {p.done_tasks} / {p.total_tasks}
                  </span>
                  <div
                    style={{
                      width: 120,
                      height: 4,
                      background: "var(--surface-3)",
                      borderRadius: 99,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${p.progress}%`,
                        height: "100%",
                        background: `linear-gradient(90deg, ${c.hex}, color-mix(in srgb, ${c.hex} 70%, white))`,
                        boxShadow: `0 0 8px -2px ${c.glow}`,
                      }}
                    />
                  </div>
                  <span
                    className="tabular font-semibold"
                    style={{
                      fontSize: 16,
                      color: "var(--ink)",
                      minWidth: 48,
                      textAlign: "right",
                    }}
                  >
                    {p.progress}%
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  suffix,
  highlight,
}: {
  label: string;
  value: string;
  suffix?: string;
  highlight?: boolean;
}) {
  return (
    <div className="card" style={{ padding: "20px 18px" }}>
      <div className="eyebrow mb-3">{label}</div>
      <div className="flex items-baseline gap-2">
        <span
          className="tabular font-semibold leading-none"
          style={{
            fontSize: "clamp(28px, 3.6vw, 38px)",
            color: highlight ? "var(--accent)" : "var(--ink)",
            textShadow: highlight ? "0 0 24px var(--accent-glow)" : "none",
          }}
        >
          {value}
        </span>
        {suffix ? (
          <span
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
            }}
          >
            {suffix}
          </span>
        ) : null}
      </div>
    </div>
  );
}
