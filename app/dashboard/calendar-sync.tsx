"use client";

import { useState } from "react";

type CalendarSyncProps = {
  subscriptionUrl: string;
  downloadUrl: string;
  emailUrl: string;
};

export function CalendarSync({
  subscriptionUrl,
  downloadUrl,
  emailUrl,
}: CalendarSyncProps) {
  const [copied, setCopied] = useState(false);
  const webcalUrl = (() => {
    try {
      const parsed = new URL(subscriptionUrl);
      if (parsed.protocol === "http:") {
        return subscriptionUrl.replace(/^http:/, "webcal:");
      }
      if (parsed.protocol === "https:") {
        return subscriptionUrl.replace(/^https:/, "webcal:");
      }
    } catch {
      return subscriptionUrl;
    }
    return subscriptionUrl;
  })();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webcalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
      <h2 className="text-xl font-semibold text-zinc-900">
        Calendar sync
      </h2>
      <p className="mt-2 text-sm text-zinc-600">
        Subscribe once and your promises stay updated automatically in your
        calendar.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Subscription URL
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={webcalUrl}
            readOnly
            className="h-11 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-xs text-zinc-700"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <a
          href={downloadUrl}
          download
          className="inline-flex h-11 items-center justify-center rounded-2xl border border-emerald-200 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
        >
          Download .ics
        </a>
        <a
          href={webcalUrl}
          className="inline-flex h-11 items-center justify-center rounded-2xl border border-zinc-200 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Open feed
        </a>
        <a
          href={emailUrl}
          className="inline-flex h-11 items-center justify-center rounded-2xl border border-amber-200 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
        >
          Email me
        </a>
      </div>
    </div>
  );
}
