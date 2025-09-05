export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "in_progress" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  due_Date?: string; // ISO string
  project?:string | number;
  commentsCount?: number;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
}

export type GetTasksArgs = {
  project?: number | string | null;
  q?: string;
  status?: string[];
  priority?: string[];
};


export type TaskImage = {
  id: number | string;
  task: number | string;
  caption?: string;
  url?: string;
  image?: string;
  created_at?: string;
};