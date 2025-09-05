"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useGetProjectListQuery } from "@/store/apis/api";
import { X } from "lucide-react";

// If you already have a Project type, import it instead.
// import type { Project } from "@/types";
type Project = { id: number | string; title: string; description?: string };

type DropdownProps = {
  selected: Project | null; // null means "All projects"
  onSelect: (project: Project | null) => void;
  buttonLabel?: string; // optional static label if you don't want dynamic
};

const ProjectsDropdown: React.FC<DropdownProps> = ({
  selected,
  onSelect,
  buttonLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const toggle = () => setIsOpen((v) => !v);
  const close = () => setIsOpen(false);

  // Fetch projects
  const { data, isFetching, isError } = useGetProjectListQuery();

  // Normalize possible response shapes -> Project[]
  const projects: Project[] = useMemo(() => {
    if (Array.isArray(data)) return data as Project[];
    const r: any = data ?? {};
    if (Array.isArray(r.results)) return r.results as Project[];
    if (Array.isArray(r.items)) return r.items as Project[];
    return [];
  }, [data]);

  // Close on click outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        close();
    };
    if (isOpen) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    if (isOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const currentLabel =
    buttonLabel ?? (selected ? selected.title : "All projects");

  return (
    <div className="relative inline-flex" ref={menuRef}>
      <span className="inline-flex divide-x divide-gray-300 overflow-hidden rounded border border-gray-300 bg-white shadow-sm">
        <button
          type="button"
          onClick={toggle}
          className="px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:relative"
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          {currentLabel}
        </button>

        <button
          type="button"
          onClick={toggle}
          className="px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:relative"
          aria-label="Toggle menu"
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="size-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m19.5 8.25-7.5 7.5-7.5-7.5"
            />
          </svg>
        </button>
      </span>

      <div
        role="menu"
        aria-hidden={!isOpen}
        className={`absolute top-10 z-50 w-56 overflow-hidden rounded border border-gray-300 bg-white shadow-sm ${
          isOpen ? "" : "hidden"
        }`}
      >
        {isFetching && (
          <div className="px-3 py-2 text-sm text-gray-500">
            Loading projects…
          </div>
        )}

        {isError && (
          <div className="px-3 py-2 text-sm text-red-600">
            Failed to load projects.
          </div>
        )}

        {!isFetching && !isError && (
          <>
            {/* All projects option */}
            <button
              role="menuitem"
              className={`w-full text-left block px-3 py-2 text-sm hover:bg-gray-50 ${
                selected === null
                  ? "font-semibold text-gray-900"
                  : "text-gray-700"
              }`}
              onClick={() => {
                onSelect(null);
                close();
              }}
            >
              All projects
            </button>

            {/* Project list */}
            {projects.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No projects yet
              </div>
            ) : (
              projects.map((p) => (
                <div key={p.id} className="flex">
                  <button
                    role="menuitem"
                    className={`w-full text-left block px-3 py-2 text-sm hover:bg-gray-50 ${
                      selected?.id === p.id
                        ? "font-semibold text-gray-900"
                        : "text-gray-700"
                    }`}
                    onClick={() => {
                      onSelect(p);
                      close();
                    }}
                  >
                    {p.title}
                  </button>
                  <button>
                    <X className="text-red-600" />
                  </button>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProjectsDropdown;
