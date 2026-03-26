"use server";

import { revalidatePath } from "next/cache";

import { createServerClient } from "@/lib/supabase/server";
import type { FeedbackRow } from "@/lib/types/service";

export type ListFeedbacksResult =
  | { ok: true; data: FeedbackRow[] }
  | { ok: false; error: string; data: FeedbackRow[] };

export async function listFeedbacks(
  serviceId: string,
): Promise<ListFeedbacksResult> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("feedbacks")
      .select("*")
      .eq("service_id", serviceId)
      .order("created_at", { ascending: false });

    if (error) {
      return { ok: false, error: error.message, data: [] };
    }
    return { ok: true, data: (data ?? []) as FeedbackRow[] };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "피드백을 불러오지 못했습니다.";
    return { ok: false, error: message, data: [] };
  }
}

export type AddFeedbackResult = { ok: true } | { ok: false; error: string };

export async function addFeedback(
  serviceId: string,
  content: string,
  source?: string | null,
): Promise<AddFeedbackResult> {
  const text = content.trim();
  if (!text) {
    return { ok: false, error: "내용을 입력하세요." };
  }
  const src = source?.trim() || null;
  try {
    const supabase = createServerClient();
    const { error } = await supabase.from("feedbacks").insert({
      service_id: serviceId,
      content: text,
      source: src,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    revalidatePath(`/services/${serviceId}`);
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "저장에 실패했습니다.";
    return { ok: false, error: message };
  }
}
