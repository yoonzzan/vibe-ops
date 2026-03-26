"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  addChecklistItem,
  deleteChecklistItem,
  toggleChecklistItem,
} from "@/lib/actions/checklists";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ChecklistRow } from "@/lib/types/service";

type Props = {
  serviceId: string;
  initial: ChecklistRow[];
  error: string | null;
};

export function ServiceChecklists({ serviceId, initial, error }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const content = String(fd.get("content") ?? "");

    startTransition(async () => {
      const r = await addChecklistItem(serviceId, content);
      if (r.ok) {
        e.currentTarget.reset();
        router.refresh();
      } else {
        setFormError(r.error);
      }
    });
  }

  function handleToggle(id: string, next: boolean) {
    startTransition(async () => {
      await toggleChecklistItem(serviceId, id, next);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteChecklistItem(serviceId, id);
      router.refresh();
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-medium">체크리스트</h2>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <div className="grid flex-1 gap-2">
          <Label htmlFor="chk-content" className="sr-only">
            새 항목
          </Label>
          <Input
            id="chk-content"
            name="content"
            placeholder="할 일을 입력"
            disabled={pending}
            autoComplete="off"
          />
        </div>
        <Button type="submit" disabled={pending} className="shrink-0">
          추가
        </Button>
      </form>
      {formError ? (
        <p className="text-destructive text-sm" role="alert">
          {formError}
        </p>
      ) : null}

      {initial.length === 0 && !error ? (
        <p className="text-muted-foreground text-sm">항목이 없습니다.</p>
      ) : null}

      <ul className="space-y-2">
        {initial.map((row) => (
          <li
            key={row.id}
            className="flex items-start gap-3 rounded-lg border px-3 py-2"
          >
            <input
              type="checkbox"
              checked={row.is_done}
              disabled={pending}
              onChange={(e) => handleToggle(row.id, e.target.checked)}
              className="mt-1 size-4 rounded border-input"
              aria-label={`완료: ${row.content}`}
            />
            <span
              className={
                row.is_done
                  ? "text-muted-foreground flex-1 text-sm line-through"
                  : "flex-1 text-sm"
              }
            >
              {row.content}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={pending}
              onClick={() => handleDelete(row.id)}
              className="text-destructive shrink-0"
            >
              삭제
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
