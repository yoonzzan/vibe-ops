"use server";

import { revalidatePath } from "next/cache";

import { isStage } from "@/lib/constants/stages";
import { createServerClient } from "@/lib/supabase/server";
import type { ServiceRow, Stage, StageHistoryRow, Urgency } from "@/lib/types/service";

export type ListServicesResult =
  | { ok: true; data: ServiceRow[] }
  | { ok: false; error: string; data: ServiceRow[] };

/**
 * `services` 전체 조회. 정렬: `updated_at` 내림차순 (Design §2.4 인덱스).
 */
export async function listServices(): Promise<ListServicesResult> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      return { ok: false, error: error.message, data: [] };
    }

    return { ok: true, data: (data ?? []) as ServiceRow[] };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "서비스 목록을 불러오지 못했습니다.";
    return { ok: false, error: message, data: [] };
  }
}

export type CreateServiceResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

/**
 * 서비스 생성. `stage`는 DB 기본값 `ideation`. 생성 시 `last_activity_at` 설정.
 */
export async function createService(
  formData: FormData,
): Promise<CreateServiceResult> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const urgencyRaw = String(formData.get("urgency") ?? "").trim();

  if (!name || !description) {
    return { ok: false, error: "이름과 설명은 필수입니다." };
  }

  let urgency: Urgency | null = null;
  if (urgencyRaw === "low" || urgencyRaw === "medium" || urgencyRaw === "high") {
    urgency = urgencyRaw;
  }

  const last_activity_at = new Date().toISOString();

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("services")
      .insert({
        name,
        description,
        urgency,
        last_activity_at,
      })
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data?.id) {
      return { ok: false, error: "저장 후 ID를 받지 못했습니다." };
    }

    revalidatePath("/");
    return { ok: true, id: data.id };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "저장에 실패했습니다.";
    return { ok: false, error: message };
  }
}

export type ListStageHistoryResult =
  | { ok: true; data: StageHistoryRow[] }
  | { ok: false; error: string; data: StageHistoryRow[] };

export async function listStageHistory(
  serviceId: string,
): Promise<ListStageHistoryResult> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("stage_history")
      .select("*")
      .eq("service_id", serviceId)
      .order("changed_at", { ascending: false });

    if (error) {
      return { ok: false, error: error.message, data: [] };
    }
    return { ok: true, data: (data ?? []) as StageHistoryRow[] };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "히스토리를 불러오지 못했습니다.";
    return { ok: false, error: message, data: [] };
  }
}

export type GetServiceResult =
  | { ok: true; data: ServiceRow }
  | { ok: false; error: string };

export async function getService(id: string): Promise<GetServiceResult> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data) {
      return { ok: false, error: "서비스를 찾을 수 없습니다." };
    }
    return { ok: true, data: data as ServiceRow };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "서비스를 불러오지 못했습니다.";
    return { ok: false, error: message };
  }
}

export type MoveServiceStageResult = { ok: true } | { ok: false; error: string };

/**
 * 단계 이동. DB RPC `move_service_stage` (트랜잭션). 마이그레이션 미적용 시 에러 메시지로 실패.
 */
export async function moveServiceStage(
  serviceId: string,
  toStage: Stage,
): Promise<MoveServiceStageResult> {
  if (!serviceId) {
    return { ok: false, error: "서비스 ID가 없습니다." };
  }

  try {
    const supabase = createServerClient();
    const { error } = await supabase.rpc("move_service_stage", {
      p_service_id: serviceId,
      p_to_stage: toStage,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/");
    revalidatePath(`/services/${serviceId}`);
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "단계 이동에 실패했습니다.";
    return { ok: false, error: message };
  }
}

export type UpdateServiceResult = { ok: true } | { ok: false; error: string };

/** 상세: 메타·URL·긴급도 갱신 + 단계가 바뀐 경우에만 RPC */
export async function updateService(
  serviceId: string,
  formData: FormData,
): Promise<UpdateServiceResult> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const github_url = nullableText(formData.get("github_url"));
  const deploy_url = nullableText(formData.get("deploy_url"));
  const design_url = nullableText(formData.get("design_url"));
  const prd_url = nullableText(formData.get("prd_url"));
  const stack = nullableText(formData.get("stack"));
  const urgencyRaw = String(formData.get("urgency") ?? "").trim();
  const stageRaw = String(formData.get("stage") ?? "").trim();

  if (!name || !description) {
    return { ok: false, error: "이름과 설명은 필수입니다." };
  }

  let urgency: Urgency | null = null;
  if (urgencyRaw === "low" || urgencyRaw === "medium" || urgencyRaw === "high") {
    urgency = urgencyRaw;
  }

  if (stageRaw && !isStage(stageRaw)) {
    return { ok: false, error: "잘못된 단계 값입니다." };
  }

  try {
    const supabase = createServerClient();

    const { data: current, error: curErr } = await supabase
      .from("services")
      .select("stage")
      .eq("id", serviceId)
      .single();

    if (curErr || !current) {
      return { ok: false, error: curErr?.message ?? "서비스를 찾을 수 없습니다." };
    }

    const { error } = await supabase
      .from("services")
      .update({
        name,
        description,
        github_url,
        deploy_url,
        design_url,
        prd_url,
        stack,
        urgency,
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", serviceId);

    if (error) {
      return { ok: false, error: error.message };
    }

    if (stageRaw && isStage(stageRaw) && stageRaw !== current.stage) {
      const move = await moveServiceStage(serviceId, stageRaw);
      if (!move.ok) {
        return move;
      }
    } else {
      revalidatePath("/");
      revalidatePath(`/services/${serviceId}`);
    }

    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "저장에 실패했습니다.";
    return { ok: false, error: message };
  }
}

function nullableText(value: FormDataEntryValue | null): string | null {
  const s = String(value ?? "").trim();
  return s === "" ? null : s;
}
