# Vibe Ops MVP — 단계별 구현 플랜

> **Summary**: Next.js 15 풀스택으로 MVP를 Phase 1~10 순서로 끝낼 때의 체크리스트·완료 조건.
>
> **Source**: Cursor 플랜 `vibe_ops_mvp_개발_5cc4721c`와 동기화 (저장소 사본).
> **Design 기준**: [mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md)
> **범위 요약**: [mvp-dashboard.plan.md](mvp-dashboard.plan.md)

## Phase 체크리스트 (요약)

| Phase | 내용 |
|-------|------|
| 1 | Supabase 프로젝트, URL·service_role, `.env.local` 초안 |
| 2 | Next.js 15, Tailwind, shadcn/ui, sonner, supabase-js, @dnd-kit, `.env.example` |
| 3 | SQL 마이그레이션 적용 (enums·4테이블·인덱스·stage default) |
| 4 | server-only Supabase + 목록 조회 + `/` 스켈레톤 |
| 5 | createService + 새 서비스 모달 |
| 6 | 13컬럼 칸반 + DnD + stage_history + 드롭다운 보조 |
| 7 | `/services/[id]` 상세·편집·체크리스트·타임라인 |
| 8 | 피드백 + `last_activity_at` |
| 9 | 수동 검증 + analysis·design 동기화 |
| 10 | (선택) Vercel 배포 |

한 번에 **한 Phase만** 끝내고 다음으로 넘어간다. 각 Phase 끝에 **완료 조건**을 만족해야 한다.

**아키텍처 (옵션 A)**

```mermaid
flowchart LR
  subgraph next [Next15]
    RSC[Server Components]
    SA[Server Actions]
  end
  subgraph supa [Supabase]
    DB[(Postgres)]
  end
  RSC --> SA
  SA -->|"service_role server-only"| DB
```

`SUPABASE_SERVICE_ROLE_KEY`는 서버 전용. `NEXT_PUBLIC_` 접두사 금지.

---

## Phase 1 — Supabase·환경

**목표**: DB를 둘 곳과 서버용 비밀값을 확보한다.

**할 일**

1. [supabase.com](https://supabase.com)에서 새 프로젝트 생성(리전·비밀번호 저장).
2. **Project URL**, **service_role** 키 복사.
3. (Next 생성 전이라도) 로컬에 `.env.local` 초안 작성: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. `.gitignore`에 `.env.local` 포함 확인.

**완료 조건**

- Dashboard에 프로젝트가 보이고 SQL Editor를 열 수 있다.
- 키가 로컬 파일에만 있고 커밋되지 않는다.

**다음**: Phase 2

---

## Phase 2 — Next.js 부트스트랩

**목표**: 앱 뼈대와 UI·DnD·토스트 의존성을 깐다.

**할 일**

1. 저장소 루트에 Next.js **15**, App Router, TypeScript, Tailwind, ESLint, `src/` 권장 (`create-next-app`).
2. **shadcn/ui** 초기화, **sonner** 추가.
3. `pnpm add @supabase/supabase-js @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities` (pnpm 없으면 npm).
4. `.env.example`에 URL·`SUPABASE_SERVICE_ROLE_KEY=` 플레이스홀더 + “서버 전용” 주석.

**완료 조건**

- `pnpm dev` / `npm run dev`로 기본 페이지가 뜬다.
- `package.json`이 커밋 가능 상태다.

**다음**: Phase 3

---

## Phase 3 — DB 스키마

**목표**: Design §2와 동일한 Postgres 객체를 만든다.

**할 일**

1. SQL 파일 작성(저장소에 `supabase/migrations/...sql` 두거나, Dashboard SQL Editor용으로만 보관).
2. 포함: `stage_enum`, `urgency_enum`; 테이블 `services`, `checklists`, `stage_history`, `feedbacks`; `services.stage` DEFAULT `'ideation'`; Design §2.4 인덱스.
3. FK: `service_id` 참조, 서비스 하드 삭제 MVP 제외 — `ON DELETE`는 문서에 한 줄로 명시(예: CASCADE 또는 RESTRICT).

**완료 조건**

- SQL이 에러 없이 실행된다.
- Table Editor에서 네 테이블이 보인다.

**다음**: Phase 4

---

## Phase 4 — 서버 클라이언트·읽기

**목표**: 서버에서만 Supabase에 붙고, 목록을 가져올 수 있다.

**할 일**

1. `src/lib/supabase/server.ts`(예): `createServerClient` with service role, `import 'server-only'`.
2. Server Action: `listServices()` 또는 동일 — `services` 전체 조회(정렬은 Design에 맞게).
3. `app/page.tsx`에서 서버에서 데이터 fetch해 **개수 또는 간단 테이블**로 표시(스타일 최소).

**완료 조건**

- 브라우저에서 빈 배열 이상(또는 시드 행)이 보인다.
- Network 탭에 service_role이 노출되지 않는다.

**다음**: Phase 5

---

## Phase 5 — 생성(슬라이스 1)

**목표**: 새 서비스 등록 후 목록에 나타난다.

**할 일**

1. Server Action `createService`: name, description 필수; stage는 DB default `ideation`; urgency 선택.
2. shadcn **Dialog** + form, 제출 시 Action 호출, `revalidatePath` 등으로 목록 갱신.
3. `last_activity_at` 생성 시 설정.

**완료 조건**

- 모달에서 저장 후 목록에 카드/행이 추가된다.
- 새로고침 후에도 유지된다.

**다음**: Phase 6

---

## Phase 6 — 칸반·단계 이동(슬라이스 2)

**목표**: 13단계 가로 스크롤 칸반에서 DnD로 stage 변경, `stage_history` 기록.

**할 일**

1. Server Action `moveServiceStage`: 트랜잭션에 가깝게 `services.stage` 갱신 + `stage_history` insert + `last_activity_at`.
2. UI: 컬럼별 카드, `@dnd-kit`으로 컬럼 간 이동; 카드/상세 진입 전 **Select로 단계 변경** 보조(Design §9).
3. 실패 시 토스트, optimistic이면 롤백.

**완료 조건**

- DnD 또는 Select로 단계 변경 시 칸반과 DB가 일치한다.
- `stage_history`에 행이 쌓인다.

**다음**: Phase 7

---

## Phase 7 — 상세 페이지(슬라이스 3)

**목표**: `/services/[id]`에서 메타·URL·체크리스트·타임라인.

**할 일**

1. 서비스 단건 조회 + 필드 수정 Server Actions(삭제 제외).
2. 체크리스트 CRUD Actions.
3. `stage_history` 시간순 타임라인 표시.

**완료 조건**

- 상세에서 저장한 링크·체크리스트가 재방문 시 유지된다.

**다음**: Phase 8

---

## Phase 8 — 피드백(슬라이스 4)

**목표**: 상세 하단에서 피드백 추가·목록.

**할 일**

1. Server Actions: addFeedback, listFeedbacks(이미 상세에서 조회 가능하면 통합).
2. `last_activity_at` 피드백 추가 시 갱신.

**완료 조건**

- 피드백이 저장·표시된다.

**다음**: Phase 9

---

## Phase 9 — 검증·문서

**목표**: PRD/Design 성공 기준과 문서 동기화.

**할 일**

1. Design §7 수동 시나리오(등록 → 이동 → 상세 → 피드백).
2. [docs/03-analysis/features/mvp-dashboard.analysis.md](../../03-analysis/features/mvp-dashboard.analysis.md) 표 채우기.
3. 구현과 다른 부분이 있으면 [mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md) 수정.

**완료 조건**

- analysis 표에 주요 행이 “일치”로 채워진다.

**다음**: Phase 10 또는 종료

---

## Phase 10 — 배포(선택)

**할 일**: Vercel 프로젝트 연결, Production/Preview 환경변수에 URL·service_role 설정, URL 유출 방지 재확인.

---

## 더 빨리 가는 분기(선택)

Design §9와 달리 **첫 출시만** 최소로 하려면:

- Phase 6에서 **@dnd-kit 없이** Select/버튼만으로 단계 이동 → 동작 확인 후 DnD 추가.
- 이 경우 Phase 2에서 `@dnd-kit` 설치를 Phase 6 직전으로 미룰 수 있다.

---

## 리스크

- 서비스 롤을 쓰는 Server Action은 “누구나 호출 가능”에 가깝다. 공개 배포 전 URL 제한·인증 추가를 문서에 백로그로 남긴다.

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-03-24 | Cursor 플랜을 docs 사본으로 저장 |
