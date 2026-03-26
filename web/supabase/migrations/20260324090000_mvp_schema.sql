-- MVP 대시보드 초기 스키마 (Design §2, implementation-phases Phase 3)
-- 적용: Supabase Dashboard → SQL Editor 에서 전체 실행, 또는 Supabase CLI `db push`

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

CREATE TYPE public.stage_enum AS ENUM (
  'ideation',
  'prd',
  'branding',
  'design',
  'architecture',
  'development',
  'qa',
  'review',
  'bugfix',
  'rework',
  'deployed',
  'running',
  'on_hold'
);

CREATE TYPE public.urgency_enum AS ENUM (
  'low',
  'medium',
  'high'
);

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
  name text NOT NULL,
  description text NOT NULL,
  stage public.stage_enum NOT NULL DEFAULT 'ideation',
  github_url text,
  deploy_url text,
  design_url text,
  prd_url text,
  stack text,
  urgency public.urgency_enum,
  last_activity_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
  service_id uuid NOT NULL REFERENCES public.services (id) ON DELETE CASCADE,
  content text NOT NULL,
  is_done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.stage_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
  service_id uuid NOT NULL REFERENCES public.services (id) ON DELETE CASCADE,
  from_stage public.stage_enum,
  to_stage public.stage_enum NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.feedbacks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
  service_id uuid NOT NULL REFERENCES public.services (id) ON DELETE CASCADE,
  content text NOT NULL,
  source text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- Indexes (Design §2.4)
-- -----------------------------------------------------------------------------

CREATE INDEX idx_services_stage ON public.services (stage);

CREATE INDEX idx_services_updated_at ON public.services (updated_at DESC);

CREATE INDEX idx_stage_history_service_changed ON public.stage_history (
  service_id,
  changed_at DESC
);

-- -----------------------------------------------------------------------------
-- updated_at (services)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_services_updated_at ()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER services_set_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE PROCEDURE public.set_services_updated_at ();

-- -----------------------------------------------------------------------------
-- RLS (Design 옵션 A): 테이블 보호. service_role 키는 RLS를 우회한다.
-- anon/authenticated 에는 정책이 없으므로 직접 접근 불가.
-- -----------------------------------------------------------------------------

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.stage_history ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;
