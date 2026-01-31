# Step 2 — Supabase Setup & Database Schema

## Goal
Set up Supabase project configuration and database schema aligned with product requirements.

## Scope
- Create Supabase project and connect credentials.
- Define tables: `promises`, `check_ins`, `reminder_logs`.
- Configure Row Level Security (RLS) with user ownership rules.
- Add database enums and indexes as needed.

## Dependencies
- Step 1 completed (Next.js project initialized).

## Tasks
- Create Supabase project in the dashboard.
- Add environment variables for Supabase URL and anon key.
- Define SQL for the core tables:
  - `promises` (user_id, title, reminder_time, tone_preference, active, created_at)
  - `check_ins` (promise_id, user_id, date, status, check_in_time, broken_at_time)
  - `reminder_logs` (promise_id, reminder_time, escalation_level)
- Add enum types for `tone_preference` and `status`.
- Add indexes on `user_id`, `promise_id`, and `date` where relevant.
- Enable RLS and create policies to restrict access to authenticated user data.

## Acceptance Criteria
- Supabase connection works from the app.
- Tables and enums exist with correct fields.
- RLS policies prevent cross-user access.

## Notes / Constraints
- All queries must be scoped to the authenticated user.
- Do not trust client-only user IDs.
