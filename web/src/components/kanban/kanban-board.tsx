"use client";

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useEffect, useState } from "react";

import { STAGE_LABELS, STAGE_ORDER, isStage } from "@/lib/constants/stages";
import { moveServiceStage } from "@/lib/actions/services";
import type { ServiceRow, Stage } from "@/lib/types/service";

import { KanbanServiceCard } from "./kanban-service-card";
import { KanbanStageColumn } from "./kanban-stage-column";

type Props = {
  services: ServiceRow[];
};

function resolveTargetStage(
  overId: string | undefined,
  rows: ServiceRow[],
): Stage | null {
  if (!overId) {
    return null;
  }
  if (isStage(overId)) {
    return overId;
  }
  const row = rows.find((s) => s.id === overId);
  return row ? row.stage : null;
}

export function KanbanBoard({ services: initial }: Props) {
  const [rows, setRows] = useState<ServiceRow[]>(initial);
  const [moveError, setMoveError] = useState<string | null>(null);

  useEffect(() => {
    setRows(initial);
  }, [initial]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setMoveError(null);

    const serviceId = String(active.id);
    const toStage = resolveTargetStage(over?.id ? String(over.id) : undefined, rows);

    if (!toStage) {
      return;
    }

    const current = rows.find((s) => s.id === serviceId);
    if (!current || current.stage === toStage) {
      return;
    }

    const previous = rows;
    setRows((prev) =>
      prev.map((s) =>
        s.id === serviceId ? { ...s, stage: toStage } : s,
      ),
    );

    void (async () => {
      const result = await moveServiceStage(serviceId, toStage);
      if (!result.ok) {
        setRows(previous);
        setMoveError(result.error);
      }
    })();
  }

  const byStage = STAGE_ORDER.reduce(
    (acc, stage) => {
      acc[stage] = rows.filter((s) => s.stage === stage);
      return acc;
    },
    {} as Record<Stage, ServiceRow[]>,
  );

  return (
    <div className="space-y-3">
      {moveError ? (
        <p className="text-destructive text-sm" role="alert">
          {moveError}
        </p>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-2">
          {STAGE_ORDER.map((stage) => (
            <KanbanStageColumn
              key={stage}
              stage={stage}
              title={STAGE_LABELS[stage]}
              count={byStage[stage].length}
            >
              {byStage[stage].map((s) => (
                <KanbanServiceCard key={s.id} service={s} />
              ))}
            </KanbanStageColumn>
          ))}
        </div>
      </DndContext>
    </div>
  );
}
