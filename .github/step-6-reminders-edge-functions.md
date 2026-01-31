# Step 6 — Adaptive Reminders & Edge Functions

## Goal
Implement reminder logic that adapts to behavior using Supabase Edge Functions and cron jobs.

## Scope
- Reminder scheduling logic.
- Context-aware message selection.
- Adaptive reminder timing.
- Friction-based escalation.

## Dependencies
- Step 2 completed (schema).
- Step 5 completed (check-ins).

## Tasks
- Build Edge Function for daily reminder scheduling.
- Query recent check-ins (last 3–7 days) to choose reminder tone.
- Calculate adaptive reminder time based on average `broken_at_time`.
- Log reminder attempts and escalation levels.
- Implement friction-based escalation (normal → strong → forced interaction).

## Acceptance Criteria
- Reminders adjust based on user behavior.
- Reminder time moves earlier based on break history.
- Escalation logic works deterministically.

## Notes / Constraints
- Must feel smart without calling it AI.
- No external AI/ML services.
