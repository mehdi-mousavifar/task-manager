"use client";

import React, { useMemo, useState } from "react";
import type { FC } from "react";
import { Calendar, Inbox, Layers } from "lucide-react";
import { Priority, Status, Task } from "@/types";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/SideBar";
import Section from "@/components/Section";
import TaskList from "@/components/TaskList";
import NewTaskSheet from "@/components/NewTaskSheet";
import Protected from "@/components/Protected";

import {
  useGetTasksListQuery,
  useToggleTaskMutation,
  useCreateTaskMutation,
  useCreateProjectMutation,
  useUploadTaskImagesMutation,
  useGetProjectListQuery,
} from "@/store/apis/api";

import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import NewProjectSheet from "@/components/NewProjectSheet";

// If you already have a Project type in "@/types", import it instead.
type Project = { id: number | string; title: string; description?: string };

const TodoPage: FC = () => {
  // ---- Auth gate (skip query until token exists) ----
  const accessToken = useSelector((s: RootState) => s.auth.accessToken);

  // ---- UI state (filters + UI controls) ----
  const [query, setQuery] = useState("");
  const [activeStatuses, setActiveStatuses] = useState<Status[]>([
    "todo",
    "in_progress",
  ]);
  const [activePriorities, setActivePriorities] = useState<Priority[]>([
    "low",
    "medium",
    "high",
  ]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);

  // ---- Server query (filter on backend) ----
  const listArgs =
    selectedProject || query || activeStatuses.length || activePriorities.length
      ? {
          project: selectedProject?.id ?? undefined,
          q: query || undefined,
          status: activeStatuses,
          priority: activePriorities,
        }
      : undefined;

  const {
    data: tasksData,
    isFetching,
    isError,
  } = useGetTasksListQuery(listArgs, { skip: !accessToken });

  const { data: projectData } = useGetProjectListQuery();

  // Normalize response to Task[]
  const tasks: Task[] = useMemo(() => {
    if (!tasksData) return [];
    if (Array.isArray(tasksData)) return tasksData as Task[];
    const r: any = tasksData;
    if (Array.isArray(r.results)) return r.results as Task[];
    if (Array.isArray(r.items)) return r.items as Task[];
    return [];
  }, [tasksData]);

  // ---- Mutations ----
  const [toggleTask] = useToggleTaskMutation();
  const [createTask] = useCreateTaskMutation();
  const [createProject] = useCreateProjectMutation();
  const [uploadTaskImages] = useUploadTaskImagesMutation();

  const onToggleDone = async (id: string) => {
    const current = tasks.find((t) => String(t.id) === String(id));
    if (!current) return;
    const nextStatus: Status =
      current.status === "todo"
        ? "in_progress"
        : current.status === "in_progress"
        ? "done"
        : "todo";

    try {
      await toggleTask({ id, status: nextStatus }).unwrap();
      // List refetches via invalidatesTags
    } catch (e) {
      console.error("Toggle task failed:", e);
    }
  };

  const onCreateTask = async (draft: {
    title: string;
    description?: string | null;
    priority: Priority;
    due_date?: string | null; // from your sheet – we’ll map to snake_case
    project?: string | null;
    files?: File[];
  }) => {
    const payload = {
      title: draft.title,
      description: draft.description || undefined,
      status: "todo" as Status,
      priority: draft.priority,
      // backend expects snake_case (adjust if your API expects camelCase)
      due_date: draft.due_date || undefined,
      // optionally include the selected project when creating:
      project: selectedProject?.id ?? undefined,
    };
    try {
      const created = await createTask(payload as any).unwrap();
      if (draft.files?.length) {
        await uploadTaskImages({
          taskId: Number(created.id),
          files: draft.files,
        }).unwrap();
      }
      setIsNewTaskOpen(false);
    } catch (e) {
      console.error("Create task failed:", e);
    }
  };
  const onCreateProject = async (draft: {
    title: string;
    description?: string | null;
  }) => {
    const payload = {
      title: draft.title,
      description: draft.description || undefined,
    };
    try {
      await createProject(payload as any).unwrap();
      setIsNewProjectOpen(false);
    } catch (e) {
      console.error("Create project failed:", e);
    }
  };

  // ---- Grouping (Overdue / Today / Upcoming) ----
  const groups = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const endOfToday = startOfToday + 24 * 3600 * 1000 - 1;

    const overdue: Task[] = [];
    const todayTasks: Task[] = [];
    const upcoming: Task[] = [];

    for (const t of tasks) {
      // support camel or snake just in case
      const due = (t as any).dueDate ?? (t as any).due_date ?? null;
      if (!due) {
        upcoming.push(t);
        continue;
      }
      const ts = new Date(due as string).getTime();
      if (ts < startOfToday) overdue.push(t);
      else if (ts <= endOfToday) todayTasks.push(t);
      else upcoming.push(t);
    }
    return { overdue, today: todayTasks, upcoming };
  }, [tasks]);

  // ---- Basic loading/error UI ----
  if (!accessToken) {
    // Protected will redirect; return null to avoid flicker
    return (
      <Protected>
        <div />
      </Protected>
    );
  }

  return (
    <Protected>
      <div className="min-h-screen bg-neutral-50 text-neutral-900">
        <TopBar
          query={query}
          onQueryChange={setQuery}
          onNewTask={() => setIsNewTaskOpen(true)}
          onNewProject={() => setIsNewProjectOpen(true)}
        />

        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6 p-6">
          <aside className="col-span-12 md:col-span-3">
            <Sidebar
              // status chips
              statuses={activeStatuses}
              onToggleStatus={(s) =>
                setActiveStatuses((prev) =>
                  prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                )
              }
              // priority chips
              priorities={activePriorities}
              onTogglePriority={(p) =>
                setActivePriorities((prev) =>
                  prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
                )
              }
              // project dropdown (pass selection to parent)
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
            />
          </aside>

          <main className="col-span-12 md:col-span-9 space-y-8">
            {isFetching && (
              <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
                Loading tasks…
              </div>
            )}
            {isError && (
              <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm text-red-600">
                Failed to load tasks.
              </div>
            )}

            {!isFetching && !isError && (
              <>
                <Section
                  title="Overdue"
                  icon={<Calendar className="h-4 w-4" />}
                  emptyText="Nothing overdue. Nice!"
                >
                  <TaskList
                    tasks={groups.overdue}
                    onToggleDone={onToggleDone}
                  />
                </Section>

                <Section
                  title="Today"
                  icon={<Inbox className="h-4 w-4" />}
                  emptyText="No tasks for today."
                >
                  <TaskList tasks={groups.today} onToggleDone={onToggleDone} />
                </Section>

                <Section
                  title="Upcoming"
                  icon={<Layers className="h-4 w-4" />}
                  emptyText="You’re all set."
                >
                  <TaskList
                    tasks={groups.upcoming}
                    onToggleDone={onToggleDone}
                  />
                </Section>
              </>
            )}
          </main>
        </div>

        <NewTaskSheet
          open={isNewTaskOpen}
          onClose={() => setIsNewTaskOpen(false)}
          onCreate={onCreateTask}
          projects={projectData ?? []} // If your NewTaskSheet needs project options, pass them here
          // project={...}
        />
        <NewProjectSheet
          open={isNewProjectOpen}
          onClose={() => setIsNewProjectOpen(false)}
          onCreate={onCreateProject}
        />
      </div>
    </Protected>
  );
};

export default TodoPage;
