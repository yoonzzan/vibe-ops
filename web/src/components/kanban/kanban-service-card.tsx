"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import type { ServiceRow } from "@/lib/types/service";

type Props = {
  service: ServiceRow;
};

const urgencyClass: Record<NonNullable<ServiceRow["urgency"]>, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  high: "bg-destructive/15 text-destructive",
};

export function KanbanServiceCard({ service }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: service.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.55 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-card flex gap-2 rounded-lg border p-2 shadow-sm",
        isDragging && "z-10 shadow-md",
      )}
    >
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground mt-0.5 shrink-0 cursor-grab touch-none active:cursor-grabbing"
        aria-label={`${service.name} 단계 이동(드래그)`}
        {...listeners}
        {...attributes}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          href={`/services/${service.id}`}
          className="hover:text-primary line-clamp-2 text-sm font-medium underline-offset-2 hover:underline"
        >
          {service.name}
        </Link>
        <p className="text-muted-foreground line-clamp-2 text-xs">
          {service.description}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {service.urgency ? (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-medium",
                urgencyClass[service.urgency],
              )}
            >
              {service.urgency === "low"
                ? "낮음"
                : service.urgency === "medium"
                  ? "보통"
                  : "높음"}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
