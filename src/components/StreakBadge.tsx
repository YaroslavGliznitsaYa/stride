type Props = { streak: number };

export function StreakBadge({ streak }: Props) {
  const cold = streak === 0;
  return (
    <div
      className="hidden md:inline-flex items-center gap-2 mono text-[11px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-md"
      style={{
        background: cold ? "var(--surface-2)" : "var(--accent-soft)",
        color: cold ? "var(--muted)" : "var(--accent-2)",
        border: "1px solid var(--line)",
      }}
      title={cold ? "Нет дней подряд с активностью" : `${streak} дней подряд с выполнением`}
    >
      <span aria-hidden style={{ fontSize: 13, lineHeight: 1 }}>
        {cold ? "○" : "●"}
      </span>
      <span className="tabular">{streak}</span>
      <span style={{ color: "var(--muted)" }}>streak</span>
    </div>
  );
}
