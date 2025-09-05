import type { FC } from "react";
import { Task } from "@/types";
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
import React from "react";

const Section: FC<{
  title: string;
  icon?: React.ReactNode;
  emptyText?: string;
  children?: React.ReactNode;
}> = ({ title, icon, emptyText, children }) => {
  const isEmpty = React.Children.count(children) === 1 &&
    React.Children.toArray(children)[0] &&
    (children as any).props?.tasks?.length === 0;
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {icon}
      </div>
      <div className="space-y-2">
        {isEmpty ? (
          <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
            {emptyText || "No items"}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
};

export default Section;