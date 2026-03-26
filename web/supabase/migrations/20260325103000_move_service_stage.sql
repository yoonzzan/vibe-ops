-- Atomic stage move: update services + append stage_history (Design §3)
-- Call from app: supabase.rpc('move_service_stage', { p_service_id, p_to_stage })

CREATE OR REPLACE FUNCTION public.move_service_stage (
  p_service_id uuid,
  p_to_stage public.stage_enum
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from public.stage_enum;
BEGIN
  SELECT stage INTO v_from
  FROM public.services
  WHERE id = p_service_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'service not found';
  END IF;

  IF v_from = p_to_stage THEN
    RETURN;
  END IF;

  UPDATE public.services
  SET
    stage = p_to_stage,
    last_activity_at = now()
  WHERE id = p_service_id;

  INSERT INTO public.stage_history (service_id, from_stage, to_stage, changed_at)
  VALUES (p_service_id, v_from, p_to_stage, now());
END;
$$;

REVOKE ALL ON FUNCTION public.move_service_stage (uuid, public.stage_enum) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.move_service_stage (uuid, public.stage_enum) TO service_role;
