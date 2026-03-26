# 세션 정리 — MVP 대시보드 (Phase 1~5)

> **일자**: 2026-03-24  
> **범위**: [mvp-dashboard.implementation-phases.md](../../01-plan/features/mvp-dashboard.implementation-phases.md) 기준 Phase 1~5 및 `/session-wrap` 요약  
> **기준 설계**: [mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md)

---

## 1. 이번 세션에서 한 일

| Phase | 내용 |
|-------|------|
| 1 (플랜 §4·구현 단계 문서 상 Phase 1~2에 해당) | `web/`에 Next.js 15, Tailwind, shadcn/ui 초기화, `@supabase/supabase-js`, `server-only`, `.env.example`, `!.env.example` in `.gitignore` |
| 3 | `web/supabase/migrations/20260324090000_mvp_schema.sql` — `stage_enum`, `urgency_enum`, 4테이블, 인덱스, `services.updated_at` 트리거, RLS ENABLE(정책 없음·서비스 롤 우회) |
| 4 | `createServerClient()` (`server.ts`), `listServices`, `/` 동적 렌더 + 간단 테이블 |
| 5 | `createService`, shadcn Dialog/Input/Select, `revalidatePath('/')`, 생성 시 `last_activity_at` |

**주요 경로**

- 앱 루트: `web/`
- Supabase(서버 전용): `web/src/lib/supabase/server.ts` (`createAdminClient`는 하위 호환 별칭)
- 서버 액션: `web/src/lib/actions/services.ts`
- 신규 서비스 UI: `web/src/components/services/new-service-dialog.tsx`

---

## 2. 기술·제품 결정 (요약)

- **옵션 A**: `SUPABASE_SERVICE_ROLE_KEY`는 서버만; 브라우저에 노출하지 않음.
- **홈 페이지**: `export const dynamic = "force-dynamic"` — 목록이 빌드 시점에 고정되지 않도록 함.
- **자식 테이블 FK**: `ON DELETE CASCADE` (MVP에서 서비스 하드 삭제 없음, Design §2.3에 명시).
- **Dialog**: Base UI `DialogTrigger` 대신 **제어 모드 + `Button`으로 `open`** 처리.
- **문서 동기화**: Design / Analysis 표에 부트스트랩·마이그레이션·Phase 4~5 반영.

---

## 3. Git 상태 메모 (세션 말미 기준)

| 위치 | 비고 |
|------|------|
| 저장소 루트 `vibe-ops/` | `.git` 없음 → `docs/`, `AGENTS.md`, `.cursor/` 등은 **`web/` Git에 포함되지 않음** |
| `web/` | `create-next-app` 시 생성된 Git만 존재; 변경·미추적 파일 다수(앱·`supabase/`·shadcn 컴포넌트 등) |

**후속 권장**: 루트 단일 저장소로 묶거나, 문서와 앱을 한 repo에서 추적할 방식을 정한 뒤 커밋.

---

## 4. 문서·자동화·학습 (session-wrap 요약)

### 문서

- `CLAUDE.md` / `context.md`는 없음. **AGENTS.md + PDCA 경로**가 기준.
- 구현 디테일은 **Design §1·§3**, **Analysis 표**에 반영됨.
- 중복 문서화보다 Design/Analysis를 단일 소스로 유지하는 편이 좋음.

### 자동화 아이디어

- Phase마다: `cd web && npm run build`, Analysis 표 갱신.
- 선택: `web`에 검증용 npm 스크립트, 루트 Git 도입 시 pre-commit에서 `web` 빌드.

### 학습 (TIL)

- 상위 디렉터리에 다른 `package-lock.json`이 있으면 Next **Turbopack workspace root 경고** 가능 → `next.config`의 `turbopack.root`로 정리 검토.
- **루트 비Git + `web`만 Git**이면 문서 변경이 커밋에서 누락되기 쉬움.

---

## 5. 다음 세션 우선순위

1. **Phase 6** — 13컬럼 칸반, `@dnd-kit`, `moveServiceStage` + `stage_history` + `last_activity_at` 갱신.
2. **Phase 7~8** — `/services/[id]`, 체크리스트·타임라인·피드백.
3. **저장소 구조** — 루트 Git 여부 결정, `docs`와 `web` 통합 추적.
4. (선택) `implementation-phases`에 적힌 **sonner**, **@dnd-kit** 의존성 — Phase 6 전 정리.

---

## 6. 관련 링크

- [implementation-phases.md](../../01-plan/features/mvp-dashboard.implementation-phases.md)
- [mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md)
- [mvp-dashboard.analysis.md](../../03-analysis/features/mvp-dashboard.analysis.md)
- [mvp-dashboard.report.md](../features/mvp-dashboard.report.md)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 0.1 | 2026-03-24 | 초안 — session-wrap 통합 |
