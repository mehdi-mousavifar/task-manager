"use client";
import { FC, useState } from "react";
import { Priority, Project } from "@/types";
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
import Field from "./Field";
import { hexWithAlpha } from "@/utils/todo";

interface NewProjectDraft {
  title: string;
  description?: string;
}

const NewProjectSheet: FC<{
  open: boolean;
  onClose: () => void;
  onCreate: (draft: NewProjectDraft) => void;
}> = ({ open, onClose, onCreate }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("medium");

  const reset = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
  };

  const handleCreate = () => {
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      description: description.trim() || undefined,
    });
    reset();
  };

  return (
    <div
      className={`fixed inset-0 z-40 ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/20 transition-opacity ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-md transform rounded-l-2xl bg-white shadow-2xl transition-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal
      >
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-semibold text-white">
              New Project
            </span>
          </div>
          <button
            className="rounded-md p-1 hover:bg-neutral-100"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <Field label="Title" required>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Write project brief"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-200"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes..."
              rows={4}
              className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-200"
            />
          </Field>
        </div>

        <div className="mt-2 flex items-center justify-end gap-2 border-t p-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 active:translate-y-[1px]"
          >
            Create project
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewProjectSheet;
