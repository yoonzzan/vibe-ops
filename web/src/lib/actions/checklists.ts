"use server";

import { revalidatePath } from "next/cache";

import { createServerClient } from "@/lib/supabase/server";
import type { ChecklistRow } from "@/lib/types/service";

export type ListChecklistsResult =
  | { ok: true; data: ChecklistRow[] }
  | { ok: false; error: string; data: ChecklistRow[] };

export async function listChecklists(
  serviceId: string,
): Promise<ListChecklistsResult> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("checklists")
      .select("*")
      .eq("service_id", serviceId)
      .order("created_at", { ascending: true });

    if (error) {
      return { ok: false, error: error.message, data: [] };
    }
    return { ok: true, data: (data ?? []) as ChecklistRow[] };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "체크리스트를 불러오지 못했습니다.";
    return { ok: false, error: message, data: [] };
  }
}

export type MutateChecklistResult = { ok: true } | { ok: false; error: string };

export async function addChecklistItem(
  serviceId: string,
  content: string,
): Promise<MutateChecklistResult> {
  const text = content.trim();
  if (!text) {
    return { ok: false, error: "내용을 입력하세요." };
  }
  try {
    const supabase = createServerClient();
    const { error } = await supabase.from("checklists").insert({
      service_id: serviceId,
      content: text,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    revalidatePath(`/services/${serviceId}`);
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "추가에 실패했습니다.";
    return { ok: false, error: message };
  }
}

export async function toggleChecklistItem(
  serviceId: string,
  checklistId: string,
  isDone: boolean,
): Promise<MutateChecklistResult> {
  try {
    const supabase = createServerClient();
    const { error } = await supabase
      .from("checklists")
      .update({ is_done: isDone })
      .eq("id", checklistId)
      .eq("service_id", serviceId);
    if (error) {
      return { ok: false, error: error.message };
    }
    revalidatePath(`/services/${serviceId}`);
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "갱신에 실패했습니다.";
    return { ok: false, error: message };
  }
}

export async function deleteChecklistItem(
  serviceId: string,
  checklistId: string,
): Promise<MutateChecklistResult> {
  try {
    const supabase = createServerClient();
    const { error } = await supabase
      .from("checklists")
      .delete()
      .eq("id", checklistId)
      .eq("service_id", serviceId);
    if (error) {
      return { ok: false, error: error.message };
    }
    revalidatePath(`/services/${serviceId}`);
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "삭제에 실패했습니다.";
    return { ok: false, error: message };
  }
}
