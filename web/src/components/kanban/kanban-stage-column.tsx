"use client";

import { useDroppable } from "@dnd-kit/core";

import { cn } from "@/lib/utils";
import type { Stage } from "@/lib/types/service";

type Props = {
  stage: Stage;
  title: string;
  count: number;
  children: React.ReactNode;
};

export function KanbanStageColumn({ stage, title, count, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "bg-muted/40 flex min-h-[min(70vh,520px)] w-[min(100%,280px)] shrink-0 flex-col rounded-xl border",
        isOver && "border-primary ring-primary/30 ring-2",
      )}
    >
      <div className="border-b px-3 py-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-muted-foreground text-xs">{count}건</p>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
        {children}
      </div>
    </div>
  );
}
