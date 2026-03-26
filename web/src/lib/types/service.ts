/** DB `stage_enum`과 동일 순서·값 */
export type Stage =
  | "ideation"
  | "prd"
  | "branding"
  | "design"
  | "architecture"
  | "development"
  | "qa"
  | "review"
  | "bugfix"
  | "rework"
  | "deployed"
  | "running"
  | "on_hold";

export type Urgency = "low" | "medium" | "high";

/** `public.services` 행 (조회용) */
export type ServiceRow = {
  id: string;
  name: string;
  description: string;
  stage: Stage;
  github_url: string | null;
  deploy_url: string | null;
  design_url: string | null;
  prd_url: string | null;
  stack: string | null;
  urgency: Urgency | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ChecklistRow = {
  id: string;
  service_id: string;
  content: string;
  is_done: boolean;
  created_at: string;
};

export type StageHistoryRow = {
  id: string;
  service_id: string;
  from_stage: Stage | null;
  to_stage: Stage;
  changed_at: string;
};

export type FeedbackRow = {
  id: string;
  service_id: string;
  content: string;
  source: string | null;
  created_at: string;
};
