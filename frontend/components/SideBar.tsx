import { useState, type FC } from "react";
import { Priority, Status } from "@/types";
import ProjectsDropdown from "./Dropdown"; // your dropdown component

// Use your real Project type from "@/types"
type Project = { id: number | string; title: string; description?: string };

const Sidebar: FC<{
  statuses: Status[];
  onToggleStatus: (s: Status) => void;
  priorities: Priority[];
  onTogglePriority: (p: Priority) => void;

  // NEW: bubble project selection up to parent
  selectedProject: Project | null;
  onSelectProject: (p: Project | null) => void;
}> = ({
  statuses,
  onToggleStatus,
  priorities,
  onTogglePriority,
  selectedProject,
  onSelectProject,
}) => {
  return (
    <div className="sticky top-[64px] space-y-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <FilterGroup title="Status">
        <TogglePill
          active={statuses.includes("todo")}
          onClick={() => onToggleStatus("todo")}
          label="Todo"
        />
        <TogglePill
          active={statuses.includes("in_progress")}
          onClick={() => onToggleStatus("in_progress")}
          label="In progress"
        />
        <TogglePill
          active={statuses.includes("done")}
          onClick={() => onToggleStatus("done")}
          label="Done"
        />
      </FilterGroup>

      <FilterGroup title="Priority">
        <TogglePill
          active={priorities.includes("high")}
          onClick={() => onTogglePriority("high")}
          label="High"
        />
        <TogglePill
          active={priorities.includes("medium")}
          onClick={() => onTogglePriority("medium")}
          label="Medium"
        />
        <TogglePill
          active={priorities.includes("low")}
          onClick={() => onTogglePriority("low")}
          label="Low"
        />
      </FilterGroup>

      <ProjectsDropdown
        selected={selectedProject}
        onSelect={onSelectProject} // parent will receive null for "All projects" or a Project
      />
    </div>
  );
};

const FilterGroup: FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div>
    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
      {title}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const TogglePill: FC<{
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  color?: string;
  onClick?: () => void;
}> = ({ label, icon, active, color, onClick }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      active
        ? "border-neutral-800 bg-neutral-900 text-white"
        : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
    }`}
    style={
      active && color
        ? { backgroundColor: color, borderColor: color }
        : undefined
    }
  >
    {icon}
    {label}
  </button>
);

export default Sidebar;
