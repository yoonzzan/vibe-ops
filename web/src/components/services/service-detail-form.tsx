"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { updateService } from "@/lib/actions/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STAGE_LABELS, STAGE_ORDER } from "@/lib/constants/stages";
import { cn } from "@/lib/utils";
import type { ServiceRow, Stage } from "@/lib/types/service";

const URGENCY_NONE = "__none__";

type Props = {
  service: ServiceRow;
};

export function ServiceDetailForm({ service }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [urgency, setUrgency] = useState<string>(
    service.urgency ?? URGENCY_NONE,
  );
  const [stage, setStage] = useState<Stage>(service.stage);

  useEffect(() => {
    setStage(service.stage);
    setUrgency(service.urgency ?? URGENCY_NONE);
  }, [service.stage, service.urgency, service.updated_at]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("urgency", urgency === URGENCY_NONE ? "" : urgency);
    fd.set("stage", stage);

    startTransition(async () => {
      const result = await updateService(service.id, fd);
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-medium">정보·링크</h2>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-xl border p-4">
        <div className="grid gap-2">
          <Label htmlFor="svc-name">이름</Label>
          <Input
            id="svc-name"
            name="name"
            required
            defaultValue={service.name}
            disabled={pending}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="svc-desc">설명</Label>
          <textarea
            id="svc-desc"
            name="description"
            required
            rows={3}
            disabled={pending}
            defaultValue={service.description}
            className={cn(
              "flex min-h-[4.5rem] w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
            )}
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="svc-stage">단계</Label>
            <Select
              value={stage}
              onValueChange={(v) => setStage(v as Stage)}
              disabled={pending}
            >
              <SelectTrigger id="svc-stage">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STAGE_ORDER.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="svc-urgency">긴급도</Label>
            <Select
              value={urgency}
              onValueChange={(v) => setUrgency(v ?? URGENCY_NONE)}
              disabled={pending}
            >
              <SelectTrigger id="svc-urgency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={URGENCY_NONE}>없음</SelectItem>
                <SelectItem value="low">낮음</SelectItem>
                <SelectItem value="medium">보통</SelectItem>
                <SelectItem value="high">높음</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="svc-github">GitHub URL</Label>
            <Input
              id="svc-github"
              name="github_url"
              type="url"
              placeholder="https://github.com/…"
              defaultValue={service.github_url ?? ""}
              disabled={pending}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="svc-deploy">배포 URL</Label>
            <Input
              id="svc-deploy"
              name="deploy_url"
              type="url"
              placeholder="https://…"
              defaultValue={service.deploy_url ?? ""}
              disabled={pending}
            />
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="svc-design">디자인 URL</Label>
            <Input
              id="svc-design"
              name="design_url"
              type="url"
              defaultValue={service.design_url ?? ""}
              disabled={pending}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="svc-prd">PRD URL</Label>
            <Input
              id="svc-prd"
              name="prd_url"
              type="url"
              defaultValue={service.prd_url ?? ""}
              disabled={pending}
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="svc-stack">스택 (한 줄)</Label>
          <Input
            id="svc-stack"
            name="stack"
            placeholder="Next.js, Supabase…"
            defaultValue={service.stack ?? ""}
            disabled={pending}
          />
        </div>
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? "저장 중…" : "저장"}
          </Button>
        </div>
      </form>
    </section>
  );
}
