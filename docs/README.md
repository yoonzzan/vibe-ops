# Vibe Ops — 서비스 가이드

Vibe Ops 저장소의 **목적·구조·아키텍처·문서 프로세스·실행 방법**을 한곳에 정리한 문서입니다.

---

## 1. 목적

**여러 서비스의 개발 단계와 메모를 한 화면에서 관리**하는 개인용 대시보드입니다.

- 칸반으로 각 서비스가 어느 단계(아이데이션 → … → 운영 등)에 있는지 본다.
- 서비스마다 링크(GitHub·배포·디자인·PRD), 체크리스트, 단계 변경 이력, 피드백을 남긴다.
- MVP(Phase 1)는 **등록·칸반 DnD·상세·피드백**까지이며, GitHub/배포 자동 연동은 이후 단계에서 확장합니다.

자세한 요구사항은 [제품 요구사항(PRD)](00-pm/vibe-ops.prd.md)을 참고합니다.

---

## 2. 배경

서비스가 늘면 다음을 머리로만 추적하기 어렵습니다.

- 각 서비스의 진행 단계
- 저장소·배포·문서 링크
- (향후) 시장·유저 반응

Vibe Ops는 이를 **하나의 웹 앱**으로 모아 두기 위해 만들어졌습니다. 타겟은 우선 **1인 바이브코더(본인)**이며, 멀티 테넌트 SaaS는 범위 밖입니다.

---

## 3. 저장소 파일 구조

저장소 루트는 **문서**와 **앱**을 나눕니다.

```text
vibe-ops/
├── docs/                          # 기획·설계·분석·보고 (아래 §5)
│   ├── 00-pm/                     # 제품 요약 (PRD)
│   ├── 01-plan/features/          # 구현 계획·단계별 체크리스트
│   ├── 02-design/features/        # 구현 기준 설계 (DB·API·UI)
│   ├── 03-analysis/features/      # 설계 대비 구현 점검(Gap)
│   ├── 04-report/features/        # 완료 보고
│   └── 04-report/sessions/        # (선택) 작업 세션 메모
├── web/                           # Next.js 애플리케이션 (실제 서비스 코드)
│   ├── src/
│   │   ├── app/                   # App Router 페이지 (`/`, `/services/[id]`)
│   │   ├── components/            # 칸반·상세·UI 컴포넌트
│   │   └── lib/                   # Server Actions, Supabase 클라이언트, 타입
│   ├── supabase/migrations/       # PostgreSQL 스키마·RPC SQL
│   ├── .env.example               # 필요한 환경 변수 예시
│   └── package.json
├── AGENTS.md                      # AI 도구용 짧은 안내(경로 요약)
├── vibe-ops PRD.md                # 장문 초안(참고용)
└── .gitignore                     # 시크릿·빌드 산출물 제외
```

로컬 전용 비밀값은 **Git에 올리지 않습니다.** 루트의 `.env.local` 또는 `web/.env.local`은 `.gitignore`로 제외하는 것을 권장합니다.

---

## 4. 아키텍처

### 4.1 기술 스택

| 영역 | 선택 |
|------|------|
| 프론트·풀스택 프레임워크 | Next.js 15 (App Router) |
| UI | Tailwind CSS, shadcn/ui, @dnd-kit (칸반 DnD) |
| 데이터베이스 | Supabase(PostgreSQL) |
| 배포(권장) | Vercel 등 (Next 호스팅) |

### 4.2 MVP 보안·접근 모델 (옵션 A)

- **로그인 UI 없음** (1인용).
- `SUPABASE_SERVICE_ROLE_KEY`는 **서버에서만** 사용합니다. 브라우저 번들에 넣지 않습니다.
- 데이터 읽기·쓰기는 **Server Actions** 등 서버 경로에서 Supabase에 접속합니다.
- DB는 RLS를 켜 두고 정책은 최소화하는 방식 등으로, **서버(서비스 롤) 중심**으로 통일합니다.

### 4.3 데이터 흐름(요약)

```text
브라우저 (Next.js UI)
    → Server Actions / 서버 컴포넌트 데이터 로딩
        → Supabase (PostgreSQL)
```

스테이지 이동은 트랜잭션을 위해 **`move_service_stage` RPC**로 `services` 갱신과 `stage_history` 삽입을 함께 처리합니다. SQL은 `web/supabase/migrations/`에 있습니다.

### 4.4 주요 테이블

| 테이블 | 역할 |
|--------|------|
| `services` | 서비스 본문(이름, 설명, 단계, URL, 긴급도 등) |
| `checklists` | 서비스별 체크리스트 항목 |
| `stage_history` | 단계 변경 이력(타임라인) |
| `feedbacks` | 피드백 로그 |

단계(`stage`) enum과 필드 정의는 [MVP 설계서](02-design/features/mvp-dashboard.design.md)를 기준으로 합니다.

---

## 5. 문서·개발 프로세스

기능을 바꿀 때는 **문서와 코드를 같이** 맞추는 것을 원칙으로 합니다.

| 단계 | 문서 | 역할 |
|------|------|------|
| 요약 요구사항 | [docs/00-pm/vibe-ops.prd.md](00-pm/vibe-ops.prd.md) | 무엇을 만들지(범위·우선순위) |
| 계획 | [docs/01-plan/features/mvp-dashboard.plan.md](01-plan/features/mvp-dashboard.plan.md) | 슬라이스·순서 |
| 구현 기준 | [docs/02-design/features/mvp-dashboard.design.md](02-design/features/mvp-dashboard.design.md) | DB·API·화면·보안 |
| 점검 | [docs/03-analysis/features/mvp-dashboard.analysis.md](03-analysis/features/mvp-dashboard.analysis.md) | 설계 vs 코드 |
| 완료 정리 | [docs/04-report/features/mvp-dashboard.report.md](04-report/features/mvp-dashboard.report.md) | 산출·검증·교훈 |

세부 구현 순서는 [단계별 구현 플랜](01-plan/features/mvp-dashboard.implementation-phases.md)을 따릅니다.

---

## 6. 사용 방법

### 6.1 사전 준비

1. [Supabase](https://supabase.com)에서 프로젝트를 만듭니다.
2. **Project URL**과 **service_role** 키를 준비합니다. (Dashboard → Project Settings → API)

### 6.2 환경 변수

`web/.env.example`을 참고해 `web/.env.local`(또는 루트 `.env.local` — 앱이 읽는 경로에 맞춤)을 만듭니다.

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

`SUPABASE_SERVICE_ROLE_KEY`는 **절대 공개 저장소에 커밋하지 마세요.**

### 6.3 DB 마이그레이션

Supabase SQL Editor에서 `web/supabase/migrations/` 안의 SQL을 **파일 이름 순서대로** 실행합니다.

1. `20260324090000_mvp_schema.sql` — 테이블·enum·RLS 기초  
2. `20260325103000_move_service_stage.sql` — 단계 이동 RPC  

실행 후 Table Editor에서 테이블이 생성됐는지 확인합니다.

### 6.4 로컬 실행

```bash
cd web
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

### 6.5 기본 사용 흐름

1. 메인에서 **새 서비스**를 등록합니다.  
2. **칸반**에서 카드를 드래그해 단계를 바꿉니다.  
3. 카드를 열어 **상세**에서 링크·체크리스트·타임라인·피드를 봅니다.

### 6.6 배포(요약)

Next 앱은 `web/`을 루트로 두고 Vercel 등에 연결합니다. 호스팅 환경 변수에 위 Supabase 값을 동일하게 넣고, 프로덕션 DB에도 동일 마이그레이션을 적용합니다.

---

## 7. 관련 링크(이 저장소 안)

| 문서 | 설명 |
|------|------|
| [vibe-ops.prd.md](00-pm/vibe-ops.prd.md) | 제품 요구사항 |
| [mvp-dashboard.design.md](02-design/features/mvp-dashboard.design.md) | MVP 설계(아키텍처·모델·API·UI) |
| [mvp-dashboard.implementation-phases.md](01-plan/features/mvp-dashboard.implementation-phases.md) | Phase 1~10 체크리스트 |

---

*문서 최종 갱신: 제품·설계 변경 시 이 파일의 §3~§6과 Design/PRD를 함께 수정하는 것을 권장합니다.*
