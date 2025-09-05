"use client";

import { useEffect, useMemo, useState, type FC } from "react";
import { Calendar, CheckCircle2, Flag, MoreVertical } from "lucide-react";
import { Priority, Task } from "@/types";
import { fmtDate, hexWithAlpha } from "@/utils/todo";

// ↓ optional: if your task list doesn't include images, we can fetch them on demand
import { useListTaskImagesQuery } from "@/store/apis/api";

type TaskImage = {
  id: number | string;
  url?: string; // provided by serializer
  image?: string; // sometimes you might only have relative path
  caption?: string | null;
};

const TaskCard: FC<{
  task: Task;
  onToggleDone?: (id: string) => void;
}> = ({ task, onToggleDone }) => {
  // Prefer images embedded on the task (from TaskSerializer)…
  const embeddedImages = (task as any).images as TaskImage[] | undefined;

  // …otherwise (or additionally) fetch via RTK Query
  const { data: fetchedImages } = useListTaskImagesQuery(
    { taskId: task.id as any },
    { skip: !!embeddedImages } // skip if we already have images
  );

  const images: TaskImage[] = useMemo(() => {
    if (embeddedImages && Array.isArray(embeddedImages)) return embeddedImages;
    if (Array.isArray(fetchedImages)) return fetchedImages;
    return [];
  }, [embeddedImages, fetchedImages]);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const openLightbox = (idx: number) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };
  const closeLightbox = () => setLightboxOpen(false);
  const prevImage = () =>
    setLightboxIndex((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setLightboxIndex((i) => (i + 1) % images.length);

  // close on Escape
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "ArrowRight") nextImage();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  // derive a usable URL for each image (serializer usually gives .url)
  const imageUrlAt = (idx: number) => {
    const img = images[idx];
    return img?.url || img?.image || ""; // fall back if url key differs
  };

  // Support snake/camel due date
  const due = (task as any).dueDate ?? (task as any).due_date ?? null;

  return (
    <>
      <div className="group flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm transition hover:shadow">
        <button
          aria-label="toggle done"
          onClick={() => onToggleDone?.(String(task.id))}
          className={`mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full border text-white ${
            task.status === "done"
              ? "border-green-500 bg-green-500"
              : task.status === "in_progress"
              ? "border-sky-500 bg-sky-500"
              : "border-neutral-300"
          }`}
        >
          {task.status === "done" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <div className="h-2 w-2 rounded-full bg-transparent" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3
              className={`truncate text-sm font-medium ${
                task.status === "done" ? "text-neutral-400 line-through" : ""
              }`}
              title={task.title}
            >
              {task.title}
            </h3>
            <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
              <PriorityBadge priority={task.priority} />
              <button className="rounded-md p-1 hover:bg-neutral-100">
                <MoreVertical className="h-4 w-4 text-neutral-500" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
              {task.description}
            </p>
          )}

          {/* Tiny photos row */}
          {images.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5">
              {images.slice(0, 6).map((img, idx) => (
                <button
                  key={String(img.id)}
                  onClick={() => openLightbox(idx)}
                  className="relative block h-6 w-8 overflow-hidden rounded border border-neutral-200 hover:ring-2 hover:ring-neutral-300"
                  title={img.caption || "View image"}
                >
                  {/* Use next/image in a real app; plain <img> here for simplicity */}
                  <img
                    src={img.url || img.image || ""}
                    alt={img.caption || ""}
                    className="h-full w-full object-cover"
                    onError={(e) =>
                      (e.currentTarget.style.visibility = "hidden")
                    }
                  />
                </button>
              ))}
              {images.length > 6 && (
                <button
                  onClick={() => openLightbox(6)}
                  className="ml-1 rounded px-1.5 py-0.5 text-[10px] text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
                  title="View all"
                >
                  +{images.length - 6}
                </button>
              )}
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {due && (
              <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-[11px] text-neutral-600">
                <Calendar className="h-3 w-3" /> {fmtDate(due)}
              </span>
            )}
            {typeof (task as any).commentsCount === "number" &&
              (task as any).commentsCount > 0 && (
                <span className="ml-auto text-[11px] text-neutral-400">
                  {(task as any).commentsCount} comment
                  {(task as any).commentsCount > 1 ? "s" : ""}
                </span>
              )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeLightbox}
        >
          <div
            className="relative max-h-[90vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={imageUrlAt(lightboxIndex)}
              alt={images[lightboxIndex]?.caption || ""}
              className="max-h-[90vh] max-w-[90vw] rounded shadow-2xl object-contain"
            />
            {/* Controls */}
            <button
              onClick={closeLightbox}
              className="absolute right-2 top-2 rounded bg-white/80 px-2 py-1 text-xs shadow hover:bg-white"
            >
              Close
            </button>
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded bg-white/80 px-2 py-1 text-xs shadow hover:bg-white"
                >
                  ‹
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded bg-white/80 px-2 py-1 text-xs shadow hover:bg-white"
                >
                  ›
                </button>
              </>
            )}
            {images[lightboxIndex]?.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-black/50 p-2 text-center text-xs text-white">
                {images[lightboxIndex]?.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

const PriorityBadge: FC<{ priority: Priority }> = ({ priority }) => {
  const map: Record<Priority, string> = {
    high: "bg-red-100 text-red-700 border-red-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    low: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };
  const label =
    priority === "high" ? "High" : priority === "medium" ? "Medium" : "Low";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] ${map[priority]}`}
    >
      <Flag className="h-3 w-3" /> {label}
    </span>
  );
};

// If you still need label chips, keep this; otherwise remove.
const LabelChip: FC<{ label: any }> = ({ label }) => (
  <span
    className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] text-neutral-700"
    style={{
      backgroundColor: hexWithAlpha(label.color || "#e5e7eb", 0.18),
      borderColor: hexWithAlpha(label.color || "#e5e7eb", 0.6),
    }}
  >
    <span
      className="h-2 w-2 rounded-full"
      style={{ backgroundColor: label.color || "#9ca3af" }}
    />
    {label.name}
  </span>
);

export default TaskCard;
