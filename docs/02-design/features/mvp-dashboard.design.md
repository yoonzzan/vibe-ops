# Design: MVP 대시보드 (칸반 + 상세 + 등록)

> **Summary**: Next.js + Supabase 기반 Phase 1의 아키텍처, 데이터 모델, 주요 API·UI, 보안 초안.
>
> **Author**: (작성자)
> **Created**: 2026-03-24
> **Last Modified**: 2026-03-25
> **Status**: Draft

---

## 1. 아키텍처 개요

**코드 루트**: Next.js 앱은 저장소의 `web/` 디렉터리에 둔다 (루트는 PDCA 문서 중심).

**Supabase 클라이언트(서버)**: `web/src/lib/supabase/server.ts`의 `createServerClient()` — service_role, `server-only`. 하위 호환으로 `admin.ts`에서 동일 팩토리를 `createAdminClient`로 재보냄.

**확정: MVP 옵션 A (1인용·서버 중심)**  
로그인 UI 없이 진행한다. 브라우저에는 `SUPABASE_SERVICE_ROLE_KEY`를 두지 않고, **Server Actions / Route Handler만** Supabase에 쓰기·갱신·삭제를 수행한다. 읽기도 동일 서버 경로로 통일해도 되고, 읽기만 공개 RLS + anon으로 열지 여부는 팀 선택(기본은 **서버 경유 읽기**로 단순화 권장).

```mermaid
flowchart LR
  subgraph client [Browser]
    UI[Next.js App Router]
  end
  subgraph vercel [Vercel]
    UI
    API[Server Actions / Route Handlers]
  end
  subgraph supa [Supabase]
    DB[(PostgreSQL)]
  end
  UI --> API
  API --> DB
```

- 옵션 B(Supabase Auth + `user_id`)는 **후속**에 검토한다.

## 2. 데이터 모델

### 2.1 Enum: `stage`

PRD 칼럼 순서와 동일한 값 집합을 DB 제약으로 둔다.

`ideation`, `prd`, `branding`, `design`, `architecture`, `development`, `qa`, `review`, `bugfix`, `rework`, `deployed`, `running`, `on_hold`

(이름은 팀 컨벤션에 맞게 snake_case 통일)

### 2.2 Enum: `urgency` (선택)

뱃지용. nullable 허용.

`low`, `medium`, `high`

### 2.3 테이블 초안

**services**

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| name | text | 필수 |
| description | text | 필수(한줄) |
| stage | stage_enum | 필수, **기본값 `ideation`** (마이그레이션 `DEFAULT 'ideation'`) |
| github_url | text | nullable |
| deploy_url | text | nullable |
| design_url | text | nullable |
| prd_url | text | nullable |
| stack | text | nullable |
| urgency | urgency_enum | nullable, 뱃지 |
| last_activity_at | timestamptz | UI용, 트리거 또는 앱에서 갱신 |
| created_at / updated_at | timestamptz | |

**checklists**

| 컬럼 | 타입 |
|------|------|
| id, service_id FK, content, is_done, created_at |

**stage_history**

| 컬럼 | 타입 |
|------|------|
| id, service_id FK, from_stage, to_stage, changed_at |

**feedbacks**

| 컬럼 | 타입 |
|------|------|
| id, service_id FK, content, source, created_at |

**FK / 삭제**: MVP에서 서비스 **하드 삭제는 없음**(§9). 자식 테이블은 `service_id`가 `services(id)`를 참조하며 **`ON DELETE CASCADE`**로 둔다(수동 삭제·후속 Phase 대비).

### 2.4 인덱스

- `services(stage)`, `services(updated_at desc)`
- `stage_history(service_id, changed_at desc)`

## 3. API / 서버 동작

| 작업 | 방식 | 비고 |
|------|------|------|
| 서비스 목록 | read | 스테이지별 그룹 또는 전체+클라이언트 그룹 |
| 서비스 생성 | insert (`createService` Server Action, `revalidatePath('/')`) | 생성 시 `last_activity_at` = now |
| 스테이지 변경 | PostgreSQL RPC `move_service_stage(p_service_id, p_to_stage)` — `services` 갱신 + `stage_history` 삽입을 한 트랜잭션으로 처리. 앱은 `supabase.rpc('move_service_stage', …)` 호출 후 `revalidatePath('/')` 등 | 마이그레이션 `20260325103000_move_service_stage.sql` |
| 체크리스트 CRUD | insert/update/delete | service_id 검증 |
| 피드백 추가·목록 | insert/select | |

## 4. UI 구조

| 경로 | 설명 |
|------|------|
| `/` | 칸반 보드 + “새 서비스” 진입점 |
| `/services/[id]` | 상세: 정보, 링크, 체크리스트, 타임라인, 피드백 |

**컴포넌트(예시)**

- `KanbanBoard`, `ServiceCard`, `StageColumn`
- `ServiceForm` (modal)
- `Checklist`, `Timeline`, `FeedbackList`

## 5. 에러 처리

- 네트워크/DB 오류 시 토스트 + 재시도 가능 메시지
- DnD 실패 시 이전 스테이지로 롤백(Optimistic UI 사용 시)

## 6. 보안

- GitHub 토큰 등은 Phase 2에서만 도입; MVP는 해당 필드 비움
- **옵션 A**: DB는 **서비스 롤로만** 앱 서버가 접근한다. RLS는 (1) `ENABLE ROW LEVEL SECURITY` 후 정책 없음 + 서비스 롤만 사용, 또는 (2) 마이그레이션 단계에서 RLS 비활성 + 동일하게 서버만 접근 — **브라우저 anon 키로 쓰기 금지**. 프로덕션에서 anon 키를 클라이언트에 실을 경우 반드시 읽기 전용·최소 권한 RLS를 별도 설계할 것.

## 7. 테스트 계획 (수동)

- 생성 → 칸반 표시 → DnD → 히스토리 행 증가
- 상세 링크 저장·체크 토글·피드백 추가

## 8. 구현 가이드 (Do 단계용 체크리스트)

- [ ] Supabase 프로젝트·환경변수 연결
- [ ] 마이그레이션 적용
- [ ] Slice 1~4 순서대로 UI 연결
- [ ] 접근성: 포커스 이동, 버튼 레이블

## 9. MVP 구현 결정 (브레인스토밍 후속)

다음은 별도 질답 없이 문서에 고정한 **MVP 기본값**이다. 변경 시 본 절과 마이그레이션을 함께 수정한다.

| 주제 | 결정 |
|------|------|
| **Next.js** | **15** (App Router). PRD 장문 초안과 동일. |
| **서비스 삭제** | **MVP 제외**. 잘못 등록 시 상세에서 편집·단계 이동으로 처리; 하드 삭제는 Phase 이후. |
| **긴급도** | `urgency_enum` (`low` / `medium` / `high`), nullable. UI는 선택 입력. |
| **칸반 레이아웃** | **13컬럼 가로 스크롤**(`overflow-x-auto`), 컬럼 최소 너비 고정으로 카드 가독성 유지. 모바일은 가로 스크롤 유지(필요 시 상단에 단계 요약 칩). |
| **단계 이동 UX** | **@dnd-kit** (`@dnd-kit/core`, `@dnd-kit/sortable` 등)로 DnD. 접근성 1차는 카드 메뉴·상세에서 **단계 선택 드롭다운**을 보조 수단으로 둔다. |

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-24 | 초안 | — |
| 0.2 | 2026-03-24 | 옵션 A 확정, stage 기본 ideation, urgency enum, MVP 결정 §9 | — |
| 0.3 | 2026-03-24 | §2.3 FK·CASCADE, 마이그레이션 `web/supabase/migrations/` | — |
| 0.4 | 2026-03-24 | §1 Supabase 서버 클라 경로(`server.ts`·`createServerClient`) | — |
| 0.5 | 2026-03-24 | §3 서비스 생성 시 `last_activity_at`·revalidate 명시 | — |
| 0.6 | 2026-03-25 | §3 스테이지 이동 RPC `move_service_stage`·마이그레이션 파일명 명시 | — |
