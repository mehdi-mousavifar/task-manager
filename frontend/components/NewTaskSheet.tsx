"use client";
import { FC, useEffect, useMemo, useRef, useState } from "react";
import { Priority, Project } from "@/types";
import { X, ChevronDown } from "lucide-react";
import Field from "./Field";

type NewTaskDraft = {
  title: string;
  description?: string;
  dueDate?: string;
  priority: Priority,
  files?: File[]; // images to upload after create
};

const MAX_FILES = 10;
const MAX_BYTES = 5 * 1024 * 1024; // 5MB per file

const NewTaskSheet: FC<{
  open: boolean;
  projects: Project[]; // unused here, kept for signature compatibility
  onClose: () => void;
  onCreate: (draft: NewTaskDraft) => void; // parent: create → then upload files
}> = ({ open, onClose, onCreate, }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [project, setProject] = useState<Project>();

  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputId = "task-image-input";

  const reset = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
    setFiles([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // local preview urls
  const previews = useMemo(
    () =>
      files.map((f) => ({
        name: f.name,
        url: URL.createObjectURL(f),
        size: f.size,
        type: f.type,
      })),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const validateAndAdd = (incoming: File[]) => {
    const next: File[] = [...files];
    let err: string | null = null;

    for (const f of incoming) {
      if (!f.type.startsWith("image/")) {
        err = "Only image files are allowed.";
        continue;
      }
      if (f.size > MAX_BYTES) {
        err = `Each file must be ≤ ${Math.round(MAX_BYTES / 1024 / 1024)}MB.`;
        continue;
      }
      if (next.length >= MAX_FILES) {
        err = `You can upload up to ${MAX_FILES} images.`;
        break;
      }
      next.push(f);
    }
    setFiles(next);
    setError(err);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) validateAndAdd(list);
    // IMPORTANT: do NOT reset here; we want the first pick to "stick"
    // (We clear in reset() after successful create)
  };

  // drag & drop
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length) validateAndAdd(list);
  };
  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) =>
    e.preventDefault();

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const handleCreate = () => {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    onCreate({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate: dueDate || undefined,
      priority,
      files: files.length ? files : undefined,
    });
    reset();
  };

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-40 ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop: only close if the click is *on* the backdrop, not inside panel */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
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
        // prevent backdrop close from internal clicks / file dialog quirks
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-semibold text-white">
              New Task
            </span>
          </div>
          <button
            className="rounded-md p-1 hover:bg-neutral-100"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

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

          <div className="grid grid-cols-2 gap-3">
            <Field label="Due date">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-200"
              />
            </Field>

            <Field label="Priority">
              <div className="relative">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full appearance-none rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-200"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </Field>
          </div>


          {/* Images picker */}
          <Field label={`Photos (${files.length}/${MAX_FILES})`}>
            <input
              id={fileInputId}
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onFileChange}
            />

            {/* Use a label to open the hidden input (more reliable than programmatic click) */}
            <label
              htmlFor={fileInputId}
              onDrop={onDrop}
              onDragOver={onDragOver}
              className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-neutral-300 px-3 py-6 text-sm text-neutral-500 hover:bg-neutral-50"
            >
              Click or drag images here to upload
            </label>

            {/* Tiny previews */}
            {files.length > 0 && (
              <div className="mt-3 grid grid-cols-6 gap-2">
                {previews.map((p) => (
                  <div key={p.url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.url}
                      alt={p.name}
                      className="h-12 w-full rounded object-cover ring-1 ring-neutral-200"
                    />
                    <button
                      className="absolute -right-1 -top-1 rounded-full bg-white p-0.5 text-[10px] shadow ring-1 ring-neutral-200"
                      onClick={() => removeFile(p.name)}
                      title="Remove"
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Field>
        </div>

        <div className="mt-2 flex items-center justify-end gap-2 border-t p-4">
          <button
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm hover:bg-neutral-50"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 active:translate-y-[1px]"
            type="button"
          >
            Create task
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewTaskSheet;
