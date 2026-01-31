# GitHub Copilot Instructions  
## Project: Personal AI Promises Tracker 🤝

You are an expert full-stack assistant helping build a **Duolingo-style, gamified self-improvement web app** using **Next.js (App Router)** and **Supabase**.

This project must feel *thoughtful, motivating, emotional, and fun* — not corporate or boring.

⚠️ DO NOT use the OpenAI API or any external AI/ML service.  
Everything should feel intelligent using **logic, patterns, and good UX copy**.

---

## 🎯 Core Product Idea

Users log **promises they make to themselves** and track whether they keep them daily.

Examples:
- “Sleep before 11”
- “No Instagram before noon”

Daily flow:
1. User receives reminder
2. User checks in: **Kept ✅ / Broke ❌**
3. App updates streaks, stats, and future reminder behavior

The app should feel like **Duolingo for self-discipline**.

---

## 🧱 Tech Stack (Strict)

- **Next.js (App Router, TypeScript)**
- **Supabase**
  - Auth (email / magic link)
  - Postgres
  - Realtime subscriptions
  - Edge Functions (cron jobs)
- Styling:
  - Tailwind CSS
  - Animations encouraged (Framer Motion)
- State:
  - Server components first
  - Client components only when necessary

---

## 🔐 Authentication Rules

- Use Supabase Auth
- Every promise is owned by a user
- All queries MUST be scoped to the authenticated user
- Never trust client-only user IDs

---

## 🗃️ Database Expectations (Conceptual)

Copilot should infer tables similar to:

### `promises`
- id
- user_id
- title
- reminder_time
- tone_preference (coach | friendly | brutal | auto)
- created_at
- active

### `check_ins`
- id
- promise_id
- user_id
- date
- status (kept | broke)
- check_in_time
- broken_at_time (nullable)

### `reminder_logs`
- promise_id
- reminder_time
- escalation_level

---

## 🔄 Realtime Behavior

- Use Supabase Realtime for:
  - Updating streaks instantly
  - Updating UI reactions (confetti, shake, emojis)
- UI should react immediately after check-in

---

## 🧠 “Feels Like AI” Logic (Very Important)

### 1️⃣ Context-Aware Reminders

Reminder message must change based on recent behavior:

- If promise was broken yesterday:
  - Stronger, earlier reminder
- If user has a 3+ day streak:
  - Softer, encouraging reminder

Implementation:
- Query last 3–7 days from Supabase
- Use simple if/else logic
- Never call this “AI” in code — it should just *feel smart*

---

### 2️⃣ Adaptive Reminder Timing ⏰

Reminders must adapt automatically.

Logic:
- Track `broken_at_time`
- Calculate average break time
- Move reminder 10–30 minutes earlier

This should be deterministic math, not ML.

---

### 3️⃣ Emotional Tone Adjustment 🧠

Support tones:
- Coach 🏋️
- Friendly 😊
- Brutally honest 😈
- Auto (system decides)

Auto-tone rules:
- Repeated failures → softer tone
- Long streak → tougher tone

Use **template-based copy**, not AI text generation.

---

### 4️⃣ Weekly “Why You Fail” Insight 🔍

Once per week:
- Generate ONE sentence insight
- Based on:
  - Day of week
  - Time of day
  - Promise category
- Use Supabase cron jobs

Example:
> “You usually break this promise on weekends after 10 PM.”

This feature is **high-impact for demos**.

---

### 5️⃣ Friction-Based Escalation 🚨

If reminders are ignored:

1. Normal reminder
2. Stronger wording
3. Forced interaction:
   - “Type YES to continue ignoring this”

This should feel psychological, not aggressive.

---

## 🎮 Gamification Rules (Duolingo-Style)

- Streaks are sacred 🔥
- Breaking a streak should feel emotional (UI shake, sad emoji)
- Keeping a streak should feel rewarding (confetti, sounds, badges)
- Use:
  - Emojis
  - Micro-copy
  - Celebrations
- Never show boring tables without personality

---

## 📆 Calendar Integration (.ics)

The app MUST support exporting promises as `.ics` files.

Rules:
- Each promise can be downloaded as an `.ics` event
- Event should:
  - Repeat daily
  - Match reminder_time
  - Have motivating description text
- Use server-side generation
- No external calendar APIs

---

## 🧩 Code Style Expectations

- Prefer clarity over cleverness
- Small, composable functions
- Strong naming
- Comments explaining **why**, not what
- Avoid over-engineering

Copilot should:
- Suggest Supabase SQL when useful
- Prefer server actions
- Respect Next.js best practices

---

## 🚫 Hard Rules

- ❌ No OpenAI API
- ❌ No fake “AI” claims
- ❌ No dark UX patterns
- ❌ No bloated abstractions

---

## 🏁 End Goal

A **simple but emotionally intelligent app** that:
- Helps users keep promises
- Feels alive and reactive
- Looks fun, not serious
- Impresses judges through *insight*, not complexity

Build like:
**Duolingo × Habit Tracker × Emotional UX**
