import type { Task } from "./types";

export function calcProjectProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0;

  const weighted = tasks.filter((t) => t.weight != null);
  const base = tasks.filter((t) => t.weight == null);

  const weightedSum = weighted.reduce((acc, t) => acc + (t.weight ?? 0), 0);
  const weightedDone = weighted
    .filter((t) => t.is_done)
    .reduce((acc, t) => acc + (t.weight ?? 0), 0);

  const baseBudget = Math.max(0, 100 - weightedSum);
  const basePerTask = base.length > 0 ? baseBudget / base.length : 0;
  const baseDone = base.filter((t) => t.is_done).length * basePerTask;

  const total = weightedDone + baseDone;
  return Math.min(100, Math.round(total));
}

export function todayBounds(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: toSqlDate(start), end: toSqlDate(end) };
}

function toSqlDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
