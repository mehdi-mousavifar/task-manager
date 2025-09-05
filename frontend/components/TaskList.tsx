import type { FC } from "react";
import {
  Plus,
  Search,
  Calendar,
  Flag,
  CheckCircle2,
  MoreVertical,
  Tag,
  X,
  ChevronDown,
  Inbox,
  Layers,
} from "lucide-react";
import TaskCard from "./TaskCard";
import { Task } from "@/types";

const TaskList: FC<{
tasks: Task[];
onToggleDone?: (id: string) => void;
}> = ({ tasks, onToggleDone }) => (
<div className="grid gap-2">
{tasks.map((t) => (
<TaskCard key={t.id} task={t} onToggleDone={onToggleDone} />
))}
</div>
);

export default TaskList;