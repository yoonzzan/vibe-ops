"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addFeedback } from "@/lib/actions/feedbacks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { FeedbackRow } from "@/lib/types/service";

type Props = {
  serviceId: string;
  initial: FeedbackRow[];
  error: string | null;
};

export function ServiceFeedbacks({ serviceId, initial, error }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const content = String(fd.get("content") ?? "");
    const source = String(fd.get("source") ?? "").trim() || null;

    startTransition(async () => {
      const r = await addFeedback(serviceId, content, source);
      if (r.ok) {
        form.reset();
        router.refresh();
      } else {
        setFormError(r.error);
      }
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-medium">피드백</h2>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border p-4">
        <div className="grid gap-2">
          <Label htmlFor="fb-content">내용</Label>
          <textarea
            id="fb-content"
            name="content"
            required
            rows={3}
            disabled={pending}
            className={cn(
              "flex min-h-[4.5rem] w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
            )}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="fb-source">출처 (선택)</Label>
          <Input
            id="fb-source"
            name="source"
            placeholder="슬랙, 미팅 메모…"
            disabled={pending}
          />
        </div>
        {formError ? (
          <p className="text-destructive text-sm" role="alert">
            {formError}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? "저장 중…" : "피드백 추가"}
          </Button>
        </div>
      </form>

      {initial.length === 0 && !error ? (
        <p className="text-muted-foreground text-sm">아직 피드백이 없습니다.</p>
      ) : null}

      <ul className="space-y-3">
        {initial.map((row) => (
          <li key={row.id} className="rounded-lg border px-3 py-2">
            <p className="text-sm whitespace-pre-wrap">{row.content}</p>
            <div className="text-muted-foreground mt-1 flex flex-wrap gap-x-2 text-xs">
              {row.source ? <span>출처: {row.source}</span> : null}
              <span>{new Date(row.created_at).toLocaleString()}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
