import { KanbanBoard } from "@/components/kanban/kanban-board";
import { NewServiceDialog } from "@/components/services/new-service-dialog";
import { listServices } from "@/lib/actions/services";

/** DB 목록은 요청마다 서버에서 조회 (빌드 시 고정 프리렌더 방지) */
export const dynamic = "force-dynamic";

export default async function Home() {
  const result = await listServices();

  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Vibe Ops</h1>
            <p className="text-muted-foreground text-sm">
              칸반 · 카드를 드래그해 단계 이동 · 상세는 카드 제목 클릭
            </p>
          </div>
          <NewServiceDialog />
        </header>

        {!result.ok ? (
          <div
            className="rounded-lg border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm"
            role="alert"
          >
            <p className="font-medium text-destructive">연결 오류</p>
            <p className="text-muted-foreground mt-1">{result.error}</p>
            <p className="text-muted-foreground mt-2 text-xs">
              `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`과
              `SUPABASE_SERVICE_ROLE_KEY`를 넣고, Supabase에 마이그레이션을
              적용했는지 확인하세요.
            </p>
          </div>
        ) : null}

        <section className="space-y-3">
          <p className="text-muted-foreground text-sm">
            등록된 서비스{" "}
            <span className="text-foreground font-medium">
              {result.data.length}
            </span>
            건
          </p>

          {result.data.length === 0 && result.ok ? (
            <p className="text-muted-foreground text-sm">
              아직 등록된 서비스가 없습니다. 「새 서비스」로 추가하세요.
            </p>
          ) : null}

          {result.data.length > 0 ? <KanbanBoard services={result.data} /> : null}
        </section>
      </div>
    </div>
  );
}
