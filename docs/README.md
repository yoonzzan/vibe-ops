# Vibe Ops — 문서 & bkit 연동

이 폴더는 [bkit (Vibecoding Kit)](https://github.com/popup-studio-ai/bkit-claude-code)의 PDCA 문서 관례와 맞춰 두었습니다. bkit은 **Claude Code 플러그인**으로 설계되어 있으며, Cursor에서는 동일한 경로에 문서를 두고 에이전트에게 산출물을 요청하는 방식으로 맞출 수 있습니다.

## bkit 공식 요구사항 (저장소 기준)

| 항목 | 내용 |
|------|------|
| Claude Code | **v2.1.78+** (훅·`${CLAUDE_PLUGIN_DATA}`·MCP 등). 문제 시 `claude update` |
| Node.js | **v18+** (훅 스크립트 실행) |
| Agent Teams (선택) | `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` — CTO 팀 모드 |

## 마켓플레이스 설치 (Claude Code)

공식 [bkit-claude-code README](https://github.com/popup-studio-ai/bkit-claude-code#quick-start)와 동일합니다.

```text
/plugin marketplace add popup-studio-ai/bkit-claude-code
/plugin install bkit
```

- 초보용 가이드: `/plugin enable bkit-starter` ([저장소 안내](https://github.com/popup-studio-ai/bkit-claude-code))
- 자동 업데이트: `~/.claude/settings.json`의 `plugins.autoUpdate` 등 ([문서 참고](https://github.com/popup-studio-ai/bkit-claude-code))

## 설정 우선순위 (커스터마이징)

Claude Code는 다음 순서로 설정을 읽습니다 ([CUSTOMIZATION-GUIDE.md](https://github.com/popup-studio-ai/bkit-claude-code/blob/main/CUSTOMIZATION-GUIDE.md) 요지).

1. **프로젝트** `.claude/` (최우선)
2. **사용자** `~/.claude/`
3. **플러그인** 설치본 (`~/.claude/plugins/bkit/` 등)

이 저장소 루트에는 아직 `.claude/`가 없을 수 있습니다. 플러그인 설치 후 필요하면 프로젝트에만 오버라이드 파일을 복사해 두면 됩니다.

## 문서 경로

### PM 단계 (공식 예시)

bkit PM 팀 산출물: `docs/00-pm/{feature}.prd.md`  
이 프로젝트: [docs/00-pm/vibe-ops.prd.md](00-pm/vibe-ops.prd.md)

### PDCA 단계 (bkit-templates 관례)

| 단계 | 경로 패턴 | 이 저장소 예시 |
|------|-----------|----------------|
| Plan | `docs/01-plan/features/{feature}.plan.md` | [mvp-dashboard.plan.md](01-plan/features/mvp-dashboard.plan.md) |
| 구현 단계(Phase 1~10) | (Plan 보조) | [mvp-dashboard.implementation-phases.md](01-plan/features/mvp-dashboard.implementation-phases.md) |
| Design | `docs/02-design/features/{feature}.design.md` | [mvp-dashboard.design.md](02-design/features/mvp-dashboard.design.md) |
| Analysis | `docs/03-analysis/features/{feature}.analysis.md` | [mvp-dashboard.analysis.md](03-analysis/features/mvp-dashboard.analysis.md) |
| Report | `docs/04-report/features/{feature}.report.md` | [mvp-dashboard.report.md](04-report/features/mvp-dashboard.report.md) |

**세션·워크로그(선택)**: [docs/04-report/sessions/](04-report/sessions/) — 예: [2026-03-24 MVP Phase 1–5 세션 정리](04-report/sessions/2026-03-24-mvp-dashboard-session-wrap.md)

`00-pm/features/`는 여러 PRD를 기능 단위로 나눌 때 선택적으로 사용할 수 있는 여분 폴더입니다. 공식 예시는 `docs/00-pm/{feature}.prd.md` 한 단계입니다.

## Claude Code에서의 PDCA 명령 (참고)

```text
/pdca pm {feature}
/pdca plan {feature}
/pdca design {feature}
/pdca do {feature}
/pdca analyze {feature}
/pdca iterate {feature}
/pdca report {feature}
/pdca status
/pdca next
```

## Cursor에서만 작업할 때

- 위 경로를 지정해 “plan/design 작성·갱신”을 요청하면 됩니다.
- 루트 [vibe-ops PRD.md](../vibe-ops%20PRD.md)는 초안 원본이며, PDCA용 정리본은 `docs/00-pm/vibe-ops.prd.md`를 기준으로 맞추는 것을 권장합니다.

## 더 읽을 것

- [bkit-claude-code](https://github.com/popup-studio-ai/bkit-claude-code) — 아키텍처, Skill Evals, 훅 레이어
- 저장소 내 `bkit-system/`, `AI-NATIVE-DEVELOPMENT.md` 등 (플러그인 클론 시)
