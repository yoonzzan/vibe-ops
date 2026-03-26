import Link from "next/link";
import { notFound } from "next/navigation";

import { ServiceChecklists } from "@/components/services/service-checklists";
import { ServiceDetailForm } from "@/components/services/service-detail-form";
import { ServiceFeedbacks } from "@/components/services/service-feedbacks";
import {
  getService,
  listStageHistory,
} from "@/lib/actions/services";
import { listChecklists } from "@/lib/actions/checklists";
import { listFeedbacks } from "@/lib/actions/feedbacks";
import { STAGE_LABELS } from "@/lib/constants/stages";
import type { Stage } from "@/lib/types/service";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function ServiceDetailPage({ params }: Props) {
  const { id } = await params;

  const [svc, checklists, feedbacks, history] = await Promise.all([
    getService(id),
    listChecklists(id),
    listFeedbacks(id),
    listStageHistory(id),
  ]);

  if (!svc.ok) {
    notFound();
  }

  const service = svc.data;

  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <nav className="text-sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
          >
            ← 칸반으로
          </Link>
        </nav>

        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {service.name}
          </h1>
          <p className="text-muted-foreground text-sm">{service.description}</p>
          <p className="text-muted-foreground text-xs">
            단계: {STAGE_LABELS[service.stage]} · 수정{" "}
            {new Date(service.updated_at).toLocaleString()}
          </p>
        </header>

        <ServiceDetailForm service={service} />

        <section className="space-y-3">
          <h2 className="text-lg font-medium">단계 타임라인</h2>
          {!history.ok ? (
            <p className="text-destructive text-sm" role="alert">
              {history.error}
            </p>
          ) : history.data.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              아직 기록이 없습니다. 칸반에서 단계를 옮기면 표시됩니다.
            </p>
          ) : (
            <ol className="border-l pl-4 space-y-3">
              {history.data.map((h) => (
                <li key={h.id} className="relative">
                  <span className="bg-background absolute -left-[21px] top-1.5 size-2 rounded-full border" />
                  <p className="text-sm">
                    <span className="text-muted-foreground">
                      {formatStage(h.from_stage)} →{" "}
                    </span>
                    <span className="font-medium">
                      {STAGE_LABELS[h.to_stage]}
                    </span>
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(h.changed_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <ServiceChecklists
          serviceId={id}
          initial={checklists.ok ? checklists.data : []}
          error={checklists.ok ? null : checklists.error}
        />

        <ServiceFeedbacks
          serviceId={id}
          initial={feedbacks.ok ? feedbacks.data : []}
          error={feedbacks.ok ? null : feedbacks.error}
        />
      </div>
    </div>
  );
}

function formatStage(s: Stage | null): string {
  if (!s) {
    return "(시작)";
  }
  return STAGE_LABELS[s];
}
