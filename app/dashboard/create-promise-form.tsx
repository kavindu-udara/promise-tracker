"use client";

import { useEffect, useState } from "react";

type CreatePromiseFormProps = {
  onCreate: (formData: FormData) => Promise<void>;
};

export function CreatePromiseForm({ onCreate }: CreatePromiseFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (success) {
      timeout = setTimeout(() => setSuccess(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [success]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(event.currentTarget);
    const formElement = event.currentTarget;
    const title = String(formData.get("title") ?? "").trim();
    const reminderTime = String(formData.get("reminder_time") ?? "").trim();
    const durationDays = Number(formData.get("duration_days") ?? 7);

    if (!title) {
      setError("Promise title is required");
      return;
    }

    if (!reminderTime) {
      setError("Reminder time is required");
      return;
    }

    if (durationDays < 1 || durationDays > 365) {
      setError("Duration must be between 1 and 365 days");
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreate(formData);
      setError(null);
      setSuccess(true);
      formElement.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create promise");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Promise created successfully!
        </div>
      )}

      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
        Promise
        <input
          name="title"
          placeholder="Sleep before 11"
          required
          disabled={isSubmitting}
          className="h-12 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </label>
      
      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
        Reminder time
        <input
          name="reminder_time"
          type="time"
          required
          disabled={isSubmitting}
          className="h-12 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </label>
      
      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
        Tone
        <select
          name="tone_preference"
          defaultValue="auto"
          disabled={isSubmitting}
          className="h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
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
          defaultValue={7}
          required
          disabled={isSubmitting}
          className="h-12 rounded-2xl border border-zinc-200 px-4 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </label>
      
      <button
        type="submit"
        disabled={isSubmitting}
        className="h-12 rounded-2xl bg-emerald-600 text-base font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Creating...
          </span>
        ) : (
          "Add promise"
        )}
      </button>
    </form>
  );
}
