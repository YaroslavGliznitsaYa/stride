import { Pool, type QueryResultRow } from "pg";
import type {
  Project,
  Task,
  ProjectWithProgress,
  TaskWithProject,
} from "./types";
import { calcProjectProgress } from "./progress";

declare global {
  // eslint-disable-next-line no-var
  var __stride_pool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __stride_init: Promise<void> | undefined;
}

function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getPool(): Pool {
  if (!global.__stride_pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL не задан. Создай .env.local или настрой переменную в Vercel."
      );
    }
    const needsSsl =
      /sslmode=require/i.test(url) ||
      /\.neon\.tech/i.test(url) ||
      /\.vercel-storage\.com/i.test(url) ||
      process.env.PGSSL === "true";
    global.__stride_pool = new Pool({
      connectionString: url,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 5,
    });
  }
  return global.__stride_pool;
}

async function ensureInitialized(): Promise<void> {
  if (!global.__stride_init) {
    global.__stride_init = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          color TEXT NOT NULL DEFAULT 'blue',
          icon TEXT,
          is_completed BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          completed_at TIMESTAMPTZ
        );
        CREATE TABLE IF NOT EXISTS tasks (
          id SERIAL PRIMARY KEY,
          project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          weight INTEGER,
          priority INTEGER NOT NULL DEFAULT 0,
          is_today BOOLEAN NOT NULL DEFAULT FALSE,
          today_date DATE,
          is_done BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          done_at TIMESTAMPTZ
        );
        CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);
        CREATE INDEX IF NOT EXISTS idx_tasks_today ON tasks(today_date);
      `);

      // Seed только если явно включено (STRIDE_SEED=1) и БД пуста
      if (process.env.STRIDE_SEED === "1") {
        const r = await pool.query<{ c: string }>("SELECT COUNT(*) AS c FROM projects");
        if (Number(r.rows[0].c) === 0) {
          await seed();
        }
      }
    })();
  }
  return global.__stride_init;
}

async function seed(): Promise<void> {
  const pool = getPool();
  const today = todayStr();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eng = (
      await client.query<{ id: number }>(
        "INSERT INTO projects (name, color, icon) VALUES ($1, $2, $3) RETURNING id",
        ["Английский", "purple", "Aa"]
      )
    ).rows[0].id;
    await insertTask(client, eng, "Урок Speaking · модуль 4", 10, 1, true, today, true);
    await insertTask(client, eng, "30 новых слов в Anki", null, 2, true, today, false);
    await insertTask(client, eng, "Просмотреть подкаст 20 минут", null, 0, false, null, true);

    const work = (
      await client.query<{ id: number }>(
        "INSERT INTO projects (name, color, icon) VALUES ($1, $2, $3) RETURNING id",
        ["Текущая работа", "blue", "→"]
      )
    ).rows[0].id;
    await insertTask(client, work, "Закрыть тикет SP-142", 20, 1, true, today, true);
    await insertTask(client, work, "Code review коллеге", null, 2, true, today, true);

    const pet = (
      await client.query<{ id: number }>(
        "INSERT INTO projects (name, color, icon) VALUES ($1, $2, $3) RETURNING id",
        ["Pet-project · Stride", "green", "★"]
      )
    ).rows[0].id;
    await insertTask(client, pet, "Сверстать дневной отчёт", null, 2, false, null, true);
    await insertTask(client, pet, "Логика переноса задач", 20, 1, true, today, false);

    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

async function insertTask(
  client: import("pg").PoolClient,
  projectId: number,
  title: string,
  weight: number | null,
  priority: number,
  isToday: boolean,
  todayDate: string | null,
  isDone: boolean
) {
  await client.query(
    `INSERT INTO tasks (project_id, title, weight, priority, is_today, today_date, is_done, done_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, ${isDone ? "NOW()" : "NULL"})`,
    [projectId, title, weight, priority, isToday, todayDate, isDone]
  );
}

// ---- DB row → app type adapters ----

type ProjectRow = Omit<Project, "is_completed"> & { is_completed: boolean };
type TaskRow = Omit<Task, "is_done" | "is_today"> & {
  is_done: boolean;
  is_today: boolean;
};

function toProject(r: ProjectRow): Project {
  return {
    ...r,
    is_completed: r.is_completed ? 1 : 0,
    created_at: String(r.created_at),
    completed_at: r.completed_at ? String(r.completed_at) : null,
  };
}

function toTask(r: TaskRow): Task {
  return {
    ...r,
    is_today: (r.is_today ? 1 : 0) as 0 | 1,
    is_done: (r.is_done ? 1 : 0) as 0 | 1,
    created_at: String(r.created_at),
    done_at: r.done_at ? String(r.done_at) : null,
    today_date: r.today_date ? String(r.today_date).slice(0, 10) : null,
  };
}

async function q<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = []
) {
  await ensureInitialized();
  return getPool().query<T>(sql, params);
}

// ---------- Sparkline ----------

async function sparklineFor(projectId: number): Promise<number[]> {
  const r = await q<{ d: string; c: string }>(
    `SELECT to_char(date(done_at AT TIME ZONE 'UTC'),'YYYY-MM-DD') AS d, COUNT(*) AS c
     FROM tasks
     WHERE project_id = $1 AND is_done = TRUE AND done_at >= NOW() - INTERVAL '6 days'
     GROUP BY d`,
    [projectId]
  );
  const map = new Map(r.rows.map((row) => [row.d, Number(row.c)]));
  const out: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push(map.get(key) ?? 0);
  }
  return out;
}

// ---------- Queries ----------

export async function listProjects(): Promise<ProjectWithProgress[]> {
  const projRes = await q<ProjectRow>(
    "SELECT * FROM projects ORDER BY is_completed ASC, id DESC"
  );
  const out: ProjectWithProgress[] = [];
  for (const row of projRes.rows) {
    const p = toProject(row);
    const tasksRes = await q<TaskRow>(
      "SELECT * FROM tasks WHERE project_id = $1",
      [p.id]
    );
    const tasks = tasksRes.rows.map(toTask);
    out.push({
      ...p,
      progress: calcProjectProgress(tasks),
      total_tasks: tasks.length,
      done_tasks: tasks.filter((t) => t.is_done).length,
      spark: await sparklineFor(p.id),
    });
  }
  return out;
}

export async function listAllProjectsLite(): Promise<Project[]> {
  const r = await q<ProjectRow>(
    "SELECT * FROM projects ORDER BY is_completed ASC, name ASC"
  );
  return r.rows.map(toProject);
}

export async function getProject(id: number): Promise<Project | null> {
  const r = await q<ProjectRow>("SELECT * FROM projects WHERE id = $1", [id]);
  return r.rows[0] ? toProject(r.rows[0]) : null;
}

export async function listProjectTasks(projectId: number): Promise<Task[]> {
  const r = await q<TaskRow>(
    `SELECT * FROM tasks
     WHERE project_id = $1
     ORDER BY is_done ASC,
              CASE WHEN priority = 0 THEN 9 ELSE priority END ASC,
              id ASC`,
    [projectId]
  );
  return r.rows.map(toTask);
}

export async function getProjectProgress(projectId: number): Promise<number> {
  const tasks = await listProjectTasks(projectId);
  return calcProjectProgress(tasks);
}

// ---------- Today / Yesterday ----------

export async function listTodayTasks(): Promise<TaskWithProject[]> {
  const r = await q<TaskRow & { project_name: string; project_color: string }>(
    `SELECT t.*, p.name AS project_name, p.color AS project_color
     FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE t.today_date = $1
     ORDER BY t.is_done ASC,
              CASE WHEN t.priority = 0 THEN 9 ELSE t.priority END ASC,
              t.id ASC`,
    [todayStr()]
  );
  return r.rows.map((row) => ({
    ...toTask(row),
    project_name: row.project_name,
    project_color: row.project_color,
  }));
}

export async function listYesterdayCarry(): Promise<TaskWithProject[]> {
  const r = await q<TaskRow & { project_name: string; project_color: string }>(
    `SELECT t.*, p.name AS project_name, p.color AS project_color
     FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE t.is_today = TRUE
       AND t.is_done = FALSE
       AND t.today_date IS NOT NULL
       AND t.today_date < $1
     ORDER BY t.today_date DESC, t.id ASC`,
    [todayStr()]
  );
  return r.rows.map((row) => ({
    ...toTask(row),
    project_name: row.project_name,
    project_color: row.project_color,
  }));
}

export type DayStats = { total: number; done: number; percent: number };

export async function getTodayStats(): Promise<DayStats> {
  const tasks = await listTodayTasks();
  const total = tasks.length;
  const done = tasks.filter((t) => t.is_done === 1).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, percent };
}

// ---------- Streak / overall stats ----------

export async function getStreak(): Promise<number> {
  const r = await q<{ d: string }>(
    `SELECT to_char(date(done_at AT TIME ZONE 'UTC'),'YYYY-MM-DD') AS d
     FROM tasks
     WHERE is_done = TRUE AND done_at IS NOT NULL
     GROUP BY d
     ORDER BY d DESC
     LIMIT 60`
  );
  if (r.rows.length === 0) return 0;
  const dates = new Set(r.rows.map((row) => row.d));
  let streak = 0;
  const cur = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (!dates.has(fmt(cur))) cur.setDate(cur.getDate() - 1);
  while (dates.has(fmt(cur))) {
    streak += 1;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
}

export type OverallStats = {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  doneTasks: number;
  completionRate: number;
  streak: number;
  last14: { date: string; done: number }[];
};

export async function getOverallStats(): Promise<OverallStats> {
  const projAll = (
    await q<{ is_completed: boolean }>("SELECT is_completed FROM projects")
  ).rows;
  const tasks = (await q<{ is_done: boolean }>("SELECT is_done FROM tasks")).rows;

  const rows = (
    await q<{ d: string; c: string }>(
      `SELECT to_char(date(done_at AT TIME ZONE 'UTC'),'YYYY-MM-DD') AS d, COUNT(*) AS c
       FROM tasks
       WHERE is_done = TRUE AND done_at >= NOW() - INTERVAL '13 days'
       GROUP BY d`
    )
  ).rows;
  const map = new Map(rows.map((r) => [r.d, Number(r.c)]));

  const last14: { date: string; done: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    last14.push({ date: key, done: map.get(key) ?? 0 });
  }

  return {
    totalProjects: projAll.length,
    activeProjects: projAll.filter((p) => !p.is_completed).length,
    completedProjects: projAll.filter((p) => p.is_completed).length,
    totalTasks: tasks.length,
    doneTasks: tasks.filter((t) => t.is_done).length,
    completionRate:
      tasks.length > 0
        ? Math.round((tasks.filter((t) => t.is_done).length / tasks.length) * 100)
        : 0,
    streak: await getStreak(),
    last14,
  };
}

// ---------- Mutations ----------

export async function createProject(
  name: string,
  color = "blue",
  icon: string | null = null
): Promise<number> {
  const r = await q<{ id: number }>(
    "INSERT INTO projects (name, color, icon) VALUES ($1, $2, $3) RETURNING id",
    [name.trim(), color, icon]
  );
  return r.rows[0].id;
}

export async function renameProject(id: number, name: string): Promise<void> {
  await q("UPDATE projects SET name = $1 WHERE id = $2", [name.trim(), id]);
}

export async function setProjectColor(id: number, color: string): Promise<void> {
  await q("UPDATE projects SET color = $1 WHERE id = $2", [color, id]);
}

export async function setProjectIcon(
  id: number,
  icon: string | null
): Promise<void> {
  await q("UPDATE projects SET icon = $1 WHERE id = $2", [icon, id]);
}

export async function completeProject(id: number): Promise<void> {
  await q(
    "UPDATE projects SET is_completed = TRUE, completed_at = NOW() WHERE id = $1",
    [id]
  );
}

export async function reopenProject(id: number): Promise<void> {
  await q(
    "UPDATE projects SET is_completed = FALSE, completed_at = NULL WHERE id = $1",
    [id]
  );
}

export async function deleteProject(id: number): Promise<void> {
  await q("DELETE FROM projects WHERE id = $1", [id]);
}

export async function createTask(
  projectId: number,
  title: string,
  weight: number | null,
  priority = 0,
  forToday = false
): Promise<number> {
  const r = await q<{ id: number }>(
    `INSERT INTO tasks (project_id, title, weight, priority, is_today, today_date)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [
      projectId,
      title.trim(),
      weight,
      priority,
      forToday,
      forToday ? todayStr() : null,
    ]
  );
  return r.rows[0].id;
}

export async function toggleTask(id: number): Promise<void> {
  const t = await q<{ is_done: boolean }>(
    "SELECT is_done FROM tasks WHERE id = $1",
    [id]
  );
  if (t.rows.length === 0) return;
  if (t.rows[0].is_done) {
    await q("UPDATE tasks SET is_done = FALSE, done_at = NULL WHERE id = $1", [id]);
  } else {
    await q("UPDATE tasks SET is_done = TRUE, done_at = NOW() WHERE id = $1", [id]);
  }
}

export async function deleteTask(id: number): Promise<void> {
  await q("DELETE FROM tasks WHERE id = $1", [id]);
}

export async function updateTask(
  id: number,
  title: string,
  weight: number | null
): Promise<void> {
  await q("UPDATE tasks SET title = $1, weight = $2 WHERE id = $3", [
    title.trim(),
    weight,
    id,
  ]);
}

export async function setTaskPriority(
  id: number,
  priority: 0 | 1 | 2 | 3
): Promise<void> {
  await q("UPDATE tasks SET priority = $1 WHERE id = $2", [priority, id]);
}

export async function flagToday(id: number, on: boolean): Promise<void> {
  if (on) {
    await q(
      "UPDATE tasks SET is_today = TRUE, today_date = $1 WHERE id = $2",
      [todayStr(), id]
    );
  } else {
    await q(
      "UPDATE tasks SET is_today = FALSE, today_date = NULL WHERE id = $1",
      [id]
    );
  }
}

export async function rollToToday(id: number): Promise<void> {
  await q("UPDATE tasks SET is_today = TRUE, today_date = $1 WHERE id = $2", [
    todayStr(),
    id,
  ]);
}
