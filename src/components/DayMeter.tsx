type Props = {
  percent: number;
  done: number;
  total: number;
};

export function DayMeter({ percent, done, total }: Props) {
  const status =
    total === 0
      ? "idle"
      : percent === 100
        ? "complete"
        : "in_progress";

  return (
    <div className="card flex items-center gap-6 fade-in">
      <div className="day-ring" style={{ ["--p" as string]: percent }}>
        <div className="day-ring-inner">
          <span className="tabular">{percent}</span>
          <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: 1 }}>%</span>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <span className="eyebrow">today</span>
          <span
            className="mono text-[10px] uppercase tracking-[0.16em] px-1.5 py-0.5 rounded"
            style={{
              background: total === 0 ? "var(--surface-2)" : "var(--accent-soft)",
              color: total === 0 ? "var(--muted)" : "var(--accent-2)",
              border: "1px solid var(--line)",
            }}
          >
            {status}
          </span>
        </div>
        <div className="text-[22px] md:text-[26px] leading-tight font-medium tabular">
          {total === 0 ? (
            <span style={{ color: "var(--muted)" }}>Нет задач за сегодня</span>
          ) : (
            <>
              <span style={{ color: "var(--accent)" }}>{done}</span>
              <span style={{ color: "var(--muted-2)" }}> / </span>
              <span>{total}</span>
              <span className="ml-2 text-[14px]" style={{ color: "var(--ink-dim)", fontWeight: 400 }}>
                задач закрыто
              </span>
            </>
          )}
        </div>
        <div className="mono text-[11px] uppercase tracking-[0.16em] mt-2" style={{ color: "var(--muted)" }}>
          {total === 0
            ? "добавь первую задачу — увидишь движение"
            : percent === 100
              ? "день закрыт полностью"
              : "продолжай — день ещё двигается"}
        </div>
      </div>
    </div>
  );
}
