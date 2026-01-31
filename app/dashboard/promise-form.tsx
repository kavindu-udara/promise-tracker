"use client";

import { useEffect, useRef, useState } from "react";

type PromiseFormProps = {
  id: string;
  title: string;
  reminderTime: string;
  tonePreference: string;
  durationDays: number;
  onUpdate: (formData: FormData) => Promise<void>;
};

export function PromiseForm({
  id,
  title,
  reminderTime,
  tonePreference,
  durationDays,
  onUpdate,
}: PromiseFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const initialValuesRef = useRef({
    title,
    reminderTime,
    tonePreference,
    durationDays,
  });

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (success) {
      timeout = setTimeout(() => setSuccess(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [success]);

  const handleFormChange = () => {
    if (!formRef.current) return;

    const formData = new FormData(formRef.current);
    const currentTitle = String(formData.get("title") ?? "").trim();
    const currentReminderTime = String(formData.get("reminder_time") ?? "").trim();
    const currentTonePreference = String(formData.get("tone_preference") ?? "auto").trim();
    const currentDurationDays = Number(formData.get("duration_days") ?? 7);

    const changed =
      currentTitle !== initialValuesRef.current.title ||
      currentReminderTime !== initialValuesRef.current.reminderTime ||
      currentTonePreference !== initialValuesRef.current.tonePreference ||
      currentDurationDays !== initialValuesRef.current.durationDays;

    setHasChanges(changed);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(event.currentTarget);
    const titleValue = String(formData.get("title") ?? "").trim();
    const reminderTimeValue = String(formData.get("reminder_time") ?? "").trim();
    const durationDaysValue = Number(formData.get("duration_days") ?? 7);

    if (!titleValue) {
      setError("Promise title is required");
      return;
    }

    if (!reminderTimeValue) {
      setError("Reminder time is required");
      return;
    }

    if (durationDaysValue < 1 || durationDaysValue > 365) {
      setError("Duration must be between 1 and 365 days");
      return;
    }

    setIsSubmitting(true);

    try {
      await onUpdate(formData);
      setError(null);
      setSuccess(true);
      setHasChanges(false);
      initialValuesRef.current = {
        title: titleValue,
        reminderTime: reminderTimeValue,
        tonePreference: String(formData.get("tone_preference") ?? "auto").trim(),
        durationDays: durationDaysValue,
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update promise");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onChange={handleFormChange}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="id" value={id} />
      
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Promise updated successfully!
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
          Promise
          <input
            name="title"
            defaultValue={title}
            required
            className="h-11 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            disabled={isSubmitting}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
          Reminder time
          <input
            name="reminder_time"
            type="time"
            defaultValue={reminderTime}
            required
            className="h-11 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            disabled={isSubmitting}
          />
        </label>
      </div>
      
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
          Tone
          <select
            name="tone_preference"
            defaultValue={tonePreference}
            className="h-11 rounded-2xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            disabled={isSubmitting}
          >
            <option value="auto">Auto</option>
            <option value="coach">Coach</option>
            <option value="friendly">Friendly</option>
            <option value="brutal">Brutal</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
          Duration (days)
          <input
            name="duration_days"
            type="number"
            min={1}
            max={365}
            defaultValue={durationDays}
            required
            className="h-11 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            disabled={isSubmitting}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !hasChanges}
        className="inline-flex h-11 items-center justify-center rounded-2xl bg-zinc-900 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <>
            <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Saving...
          </>
        ) : hasChanges ? (
          "Save changes"
        ) : (
          "No changes"
        )}
      </button>
    </form>
  );
}
