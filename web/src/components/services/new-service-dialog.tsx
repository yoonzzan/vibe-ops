"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createService } from "@/lib/actions/services";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const URGENCY_NONE = "__none__";

export function NewServiceDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urgency, setUrgency] = useState<string>(URGENCY_NONE);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setError(null);
      setUrgency(URGENCY_NONE);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("urgency", urgency === URGENCY_NONE ? "" : urgency);

    startTransition(async () => {
      const result = await createService(fd);
      if (result.ok) {
        handleOpenChange(false);
        form.reset();
        setUrgency(URGENCY_NONE);
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button type="button" onClick={() => handleOpenChange(true)}>
        새 서비스
      </Button>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>새 서비스</DialogTitle>
          <DialogDescription>
            이름과 한 줄 설명은 필수입니다. 단계는 기본값(ideation)으로
            저장됩니다.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="new-service-name">이름</Label>
            <Input
              id="new-service-name"
              name="name"
              required
              autoComplete="off"
              placeholder="예: 결제 대시보드"
              disabled={pending}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-service-description">설명</Label>
            <textarea
              id="new-service-description"
              name="description"
              required
              rows={3}
              disabled={pending}
              placeholder="한 줄로 요약"
              className={cn(
                "flex min-h-[4.5rem] w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
              )}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-service-urgency">긴급도 (선택)</Label>
            <Select
              value={urgency}
              onValueChange={(v) => setUrgency(v ?? URGENCY_NONE)}
            >
              <SelectTrigger
                id="new-service-urgency"
                className="w-full"
                disabled={pending}
              >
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
          {error ? (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => handleOpenChange(false)}
            >
              취소
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "저장 중…" : "저장"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
