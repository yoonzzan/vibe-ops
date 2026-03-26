# Analysis: MVP 대시보드 — 설계 대비 구현 점검 (Gap)

> **Summary**: Design [mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md)와 실제 코드·동작을 비교한다. 구현 전에는 빈 템플릿으로 두고, Do 이후 채운다.
>
> **Author**: (작성자)
> **Created**: 2026-03-24
> **Last Modified**: 2026-03-25
> **Status**: Draft

---

## 1. 비교 범위

- 대상 기능: Phase 1 (칸반, CRUD, 상세, 피드백)
- 기준 문서: Plan, Design, PRD

## 2. Design vs Implementation

| 항목 | 설계 (요약) | 구현 상태 | 일치 여부 | 메모 |
|------|-------------|-----------|-----------|------|
| Plan §4.1 부트스트랩 | Next 15, Tailwind, shadcn, Supabase 클라, `.env.example` | `web/` 앱, `createServerClient()` | ☑ | 서비스 롤은 `server-only` (`server.ts`) |
| Phase 3 마이그레이션 | enums·4테이블·인덱스·stage default·RLS | `web/supabase/migrations/20260324090000_mvp_schema.sql` | ☑ | Supabase에 SQL 실행 또는 CLI `db push` 필요 |
| DB 스키마 | services, checklists, stage_history, feedbacks | 위 파일과 동일 | ☑ | 원격 DB 적용 후 Table Editor로 확인 |
| 스테이지 enum | PRD 순서와 동일 | `stage_enum` 13값 | ☑ | |
| DnD + 히스토리 | 트랜잭션 권장 | `@dnd-kit/core` 칸반 + RPC `move_service_stage` | ☑ | Supabase에 `20260325103000` 마이그레이션 적용 필요 |
| 상세 페이지 | 링크·체크리스트·타임라인 | `/services/[id]`, 폼·체크리스트·피드백·히스토리 | ☑ | |
| RLS/Auth | 옵션 A | RLS ENABLE·정책 없음·서비스 롤 bypass | ☑ | 마이그레이션에 포함 |
| Phase 4 서버 읽기 | `createServerClient`, `listServices`, `/` 표 | `server.ts`, `lib/actions/services.ts`, `page.tsx` | ☑ | 홈 `force-dynamic`; service_role은 네트워크에 안 나감 |
| Phase 5 생성 | `createService`, Dialog, `revalidatePath`, `last_activity_at` | `createService` + `new-service-dialog.tsx` | ☑ | shadcn Dialog/Input/Select; stage는 DB default |

## 3. 누락·불일치

- (구현 후 기록)

## 4. 품질 메트릭 (선택)

- 수동 시나리오 통과: ☐
- 알려진 버그: 

## 5. 권장 조치

- (gap-detector / `/pdca analyze` 결과 반영)

## 6. 결론

- **Match rate (예상)**: ~90% (수동 시나리오·원격 DB 적용 후 재확인)
- **다음 액션**: Supabase에 `move_service_stage` 마이그레이션 적용 → DnD 수동 검증 → Report 초안 작성

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-24 | 템플릿 생성 | — |
