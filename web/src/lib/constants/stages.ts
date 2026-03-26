import type { Stage } from "@/lib/types/service";

/** PRD·DB와 동일 순서 (Design §2.1) */
export const STAGE_ORDER: readonly Stage[] = [
  "ideation",
  "prd",
  "branding",
  "design",
  "architecture",
  "development",
  "qa",
  "review",
  "bugfix",
  "rework",
  "deployed",
  "running",
  "on_hold",
] as const;

export const STAGE_LABELS: Record<Stage, string> = {
  ideation: "아이디어",
  prd: "PRD",
  branding: "브랜딩",
  design: "디자인",
  architecture: "아키텍처",
  development: "개발",
  qa: "QA",
  review: "리뷰",
  bugfix: "버그픽스",
  rework: "재작업",
  deployed: "배포",
  running: "운영",
  on_hold: "보류",
};

export function isStage(value: string): value is Stage {
  return (STAGE_ORDER as readonly string[]).includes(value);
}
