export type Project = {
  id: number;
  name: string;
  color: string;
  icon: string | null;
  is_completed: 0 | 1;
  created_at: string;
  completed_at: string | null;
};

export type Task = {
  id: number;
  project_id: number;
  title: string;
  weight: number | null;
  priority: 0 | 1 | 2 | 3;
  is_today: 0 | 1;
  today_date: string | null;
  is_done: 0 | 1;
  created_at: string;
  done_at: string | null;
};

export type ProjectWithProgress = Project & {
  progress: number;
  total_tasks: number;
  done_tasks: number;
  spark: number[];
};

export type TaskWithProject = Task & {
  project_name: string;
  project_color: string;
};
