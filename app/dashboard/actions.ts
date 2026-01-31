"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/app/lib/supabase/server";

function requireAuth(userId?: string | null) {
  if (!userId) {
    redirect("/auth/sign-in");
  }

  return userId;
}

export async function createPromise(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userId = requireAuth(user?.id);
  const title = String(formData.get("title") ?? "").trim();
  const reminderTime = String(formData.get("reminder_time") ?? "").trim();
  const tonePreference = String(formData.get("tone_preference") ?? "auto").trim();
  const durationRaw = Number(formData.get("duration_days") ?? 7);
  const durationDays = Number.isFinite(durationRaw) && durationRaw > 0
    ? Math.min(durationRaw, 365)
    : 7;

  if (!title || !reminderTime) {
    throw new Error("Title and reminder time are required");
  }

  const { error } = await supabase.from("promises").insert({
    user_id: userId,
    title,
    reminder_time: reminderTime,
    tone_preference: tonePreference,
    duration_days: durationDays,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/overview");
}

export async function updatePromise(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userId = requireAuth(user?.id);
  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const reminderTime = String(formData.get("reminder_time") ?? "").trim();
  const tonePreference = String(formData.get("tone_preference") ?? "auto").trim();
  const durationRaw = Number(formData.get("duration_days") ?? 7);
  const durationDays = Number.isFinite(durationRaw) && durationRaw > 0
    ? Math.min(durationRaw, 365)
    : 7;

  if (!id || !title || !reminderTime) {
    throw new Error("ID, title, and reminder time are required");
  }

  const { error } = await supabase
    .from("promises")
    .update({
      title,
      reminder_time: reminderTime,
      tone_preference: tonePreference,
      duration_days: durationDays,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/overview");
}

export async function archivePromise(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userId = requireAuth(user?.id);
  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    return;
  }

  await supabase
    .from("promises")
    .update({ active: false })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/overview");
}

export async function unarchivePromise(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userId = requireAuth(user?.id);
  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    return;
  }

  await supabase
    .from("promises")
    .update({ active: true })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/overview");
}

export async function createCheckIn(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userId = requireAuth(user?.id);
  const promiseId = String(formData.get("promise_id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (!promiseId || (status !== "kept" && status !== "broke")) {
    return;
  }

  const today = new Date();
  const date = today.toISOString().slice(0, 10);
  const brokenAtTime = status === "broke" ? today.toISOString() : null;

  await supabase.from("check_ins").upsert(
    {
      promise_id: promiseId,
      user_id: userId,
      date,
      status,
      broken_at_time: brokenAtTime,
    },
    { onConflict: "promise_id,user_id,date" }
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/overview");
}
