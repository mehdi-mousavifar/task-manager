import type { FC } from "react";
import { Plus, Search } from "lucide-react";
import LogoutButton from "./LogoutButton";

const TopBar: FC<{
  query: string;
  onQueryChange: (q: string) => void;
  onNewTask: () => void;
  onNewProject: () => void;
}> = ({ query, onQueryChange, onNewTask, onNewProject }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex justify-between max-w-7xl items-center gap-3 px-6 py-3">
        <button
          onClick={onNewProject}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3 py-2 text-sm font-medium text-white shadow hover:bg-neutral-800 active:translate-y-[1px]"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>

        <button
          onClick={onNewTask}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3 py-2 text-sm font-medium text-white shadow hover:bg-neutral-800 active:translate-y-[1px]"
        >
          <Plus className="h-4 w-4" /> Add task
        </button>
        <LogoutButton />
      </div>
      <div>
        <div className="relative mx-2 mb-3 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 py-2 text-sm outline-none ring-0 focus:border-neutral-300 focus:ring-2 focus:ring-neutral-200"
          />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
