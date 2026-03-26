# Plan: MVP 대시보드 (칸반 + 상세 + 등록)

> **Summary**: Phase 1 수직 슬라이스로 서비스 목록·칸반·상세·피드백 로그까지 일관된 사용자 흐름을 완성한다.
>
> **Author**: (작성자)
> **Created**: 2026-03-24
> **Last Modified**: 2026-03-24
> **Status**: Draft

---

## 1. 목적

PRD [docs/00-pm/vibe-ops.prd.md](../../00-pm/vibe-ops.prd.md)의 Phase 1을 구현 가능한 작업 단위로 쪼개고, 의존성과 순서를 명확히 한다.

## 2. 범위

### In

- Next.js + Supabase 기반 Phase 1 전 기능
- DB 스키마: `services`, `checklists`, `stage_history`, `feedbacks` (필드는 Design에서 확정)
- 슬라이스: 목록·등록 → 칸반 DnD → 상세(링크·체크리스트·타임라인) → 피드백

### Out

- **서비스 삭제**(하드 삭제) — MVP 제외 (Design §9)
- GitHub/Vercel 등 외부 API 연동 (Phase 2)
- 애널리틱스·알림 (Phase 3)

## 3. 요구사항 매핑

| PRD | 이 Plan |
|-----|---------|
| FR-1 칸반 | Slice 2 |
| FR-2 CRUD | Slice 1 |
| FR-3 상세 | Slice 3 |
| 피드백(Phase 1 하단) | Slice 4 |

## 4. 구현 순서 (권장)

1. **프로젝트 부트스트랩**: Next.js App Router, Tailwind, shadcn/ui, Supabase 클라이언트, `.env.example`
2. **마이그레이션**: 테이블·권한 (Design 확정: **옵션 A**, 서버만 서비스 롤로 접근, 신규 `stage` 기본 `ideation`)
3. **Slice 1**: 메인 목록 + 등록 모달
4. **Slice 2**: 스테이지별 컬럼 칸반, DnD 시 `stage` 갱신 + `stage_history` insert
5. **Slice 3**: `/services/[id]` 상세, 체크리스트 CRUD, 타임라인 조회
6. **Slice 4**: 피드백 섹션

## 5. 위험과 완화

| 위험 | 완화 |
|------|------|
| RLS/Auth 범위 불명확 | **해소**: Design 옵션 A(서버·서비스 롤), Auth UI 없음 |
| DnD 접근성 | 키보드 이동은 후속; 1차는 포인터 + 명시적 단계 선택 대안 |
| 스테이지 enum 변경 | DB enum 또는 lookup 테이블로 고정, 마이그레이션 전략 문서화 |

## 6. 성공 기준

- PRD §6 체크리스트 충족
- 주요 플로우 수동 검증(등록 → 이동 → 상세 → 피드백)

## 7. 다음 단계

- [docs/02-design/features/mvp-dashboard.design.md](../../02-design/features/mvp-dashboard.design.md)에서 API·화면·에러 처리·RLS를 구체화한다.

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-24 | 초안 | — |
| 0.2 | 2026-03-24 | Auth 옵션 A·삭제 제외 반영, 마이그레이션 줄 갱신 | — |
