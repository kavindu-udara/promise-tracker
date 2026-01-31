import Image from "next/image";
import Link from "next/link";
import heroImage from "@/assets/landing-page.jpeg";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-50 font-sans text-zinc-950">
      <div className="pointer-events-none absolute -left-32 top-[-10rem] h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute right-[-8rem] top-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pb-6 pt-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-100">
          Promise Tracker
          <span aria-hidden="true">🤝</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link
            className="hidden text-sm font-medium text-zinc-600 transition hover:text-zinc-900 sm:inline-flex"
            href="#how-it-works"
          >
            How it works
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            href="/auth/sign-in"
          >
            Start a promise
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-4 py-1 text-sm font-medium text-emerald-700">
              Daily check-ins • Streaks • Gentle nudges
            </div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Keep the promises you make to yourself every single day.
            </h1>
            <p className="text-lg text-zinc-600">
              Turn self-discipline into a game you actually want to play. Quick
              daily check-ins, streak celebrations, and smart reminders that
              adapt to how you’re doing.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                className="inline-flex h-12 items-center justify-center rounded-full bg-zinc-900 px-6 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-zinc-800"
                href="/auth/sign-in"
              >
                Start a promise
              </Link>
              <Link
                className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-200 bg-white px-6 text-base font-semibold text-zinc-900 transition hover:-translate-y-0.5 hover:bg-zinc-50"
                href="#how-it-works"
              >
                See how it works
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-zinc-200">
                <span aria-hidden="true">🔥</span> Streaks are sacred
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-zinc-200">
                <span aria-hidden="true">💬</span> Tone that fits your mood
              </span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-6 -top-6 h-full w-full rounded-[2.5rem] bg-emerald-100/60" />
            <div className="relative overflow-hidden rounded-[2.5rem] bg-white p-4 shadow-xl ring-1 ring-zinc-200">
              <Image
                alt="Playful preview of the promise tracker experience"
                className="h-full w-full rounded-[2rem] object-cover"
                priority
                src={heroImage}
              />
            </div>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-6 px-6 pb-16">
          <div className="text-base font-semibold text-zinc-700">
            Built for tiny wins that snowball into real change.
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-zinc-500">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-zinc-200">
              <span aria-hidden="true">✅</span> 2‑minute daily check‑ins
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-zinc-200">
              <span aria-hidden="true">⏰</span> Adaptive reminders
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-zinc-200">
              <span aria-hidden="true">🎯</span> Designed for consistency
            </span>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                emoji: "🔥",
                title: "Streaks that matter",
                description:
                  "See progress instantly and protect your streak with joyful celebrations.",
              },
              {
                emoji: "⏰",
                title: "Smart reminders",
                description:
                  "Reminder timing shifts earlier when you’re more likely to slip.",
              },
              {
                emoji: "💛",
                title: "Emotional tone",
                description:
                  "Choose friendly, coach, or brutally honest vibes that fit your day.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="group rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
                  <span aria-hidden="true">{item.emoji}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zinc-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="mx-auto w-full max-w-6xl rounded-[2.5rem] bg-white/80 px-6 py-16 shadow-sm ring-1 ring-zinc-200"
          id="how-it-works"
        >
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="text-3xl font-semibold text-zinc-900">
                How it works
              </h2>
              <p className="mt-3 text-zinc-600">
                Set a promise, check in daily, and watch your consistency grow.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  {
                    step: "01",
                    title: "Write a promise",
                    body: "Choose one small commitment you can keep today.",
                  },
                  {
                    step: "02",
                    title: "Check in",
                    body: "Tap Kept or Broke. No guilt, just clarity.",
                  },
                  {
                    step: "03",
                    title: "Adapt and repeat",
                    body: "Reminders adjust and your streak grows stronger.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white px-4 py-4"
                  >
                    <span className="text-sm font-semibold text-emerald-600">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-base font-semibold text-zinc-900">
                        {item.title}
                      </p>
                      <p className="text-sm text-zinc-600">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    Today’s check‑in
                  </p>
                  <p className="text-xs text-zinc-500">“No Instagram before noon”</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                  <span aria-hidden="true">🔥</span> 6‑day streak
                </span>
              </div>
              <div className="mt-6 grid gap-3">
                <button
                  className="h-11 rounded-2xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-800"
                  type="button"
                >
                  Kept ✅
                </button>
                <button
                  className="h-11 rounded-2xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                  type="button"
                >
                  Broke ❌
                </button>
              </div>
              <div className="mt-4 rounded-2xl bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                “You’re on fire. Let’s protect that streak tomorrow.”
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-24 pt-20">
          <div className="rounded-[2.5rem] bg-zinc-900 px-8 py-12 text-center text-white shadow-xl">
            <h2 className="text-3xl font-semibold">Start small, win daily.</h2>
            <p className="mt-3 text-base text-zinc-200">
              One promise. One check‑in. A streak you’ll actually care about.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-base font-semibold text-zinc-900 transition hover:-translate-y-0.5"
                href="/auth/sign-in"
              >
                Start a promise
              </Link>
              <Link
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-6 text-base font-semibold text-white transition hover:-translate-y-0.5"
                href="/dashboard"
              >
                See the dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
