# Step 8 — Weekly Insights ("Why You Fail")

## Goal
Generate a weekly, single-sentence insight about user behavior patterns.

## Scope
- Weekly cron job via Edge Functions.
- Pattern detection logic (day/time/behavior).
- Display insight on dashboard.

## Dependencies
- Step 6 completed (Edge Functions + reminder data).

## Tasks
- Build a weekly Edge Function that analyzes check-ins.
- Detect simple patterns (e.g., weekends after 10 PM).
- Generate one sentence insight using templates.
- Store and display the insight in the UI.

## Acceptance Criteria
- One insight per user per week appears on dashboard.
- Insight is deterministic and pattern-based.
- Tone matches the app’s emotional style.

## Notes / Constraints
- No AI text generation.
- Must feel “smart” via logic and phrasing.
