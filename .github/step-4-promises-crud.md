# Step 4 — Promises CRUD & Dashboard

## Goal
Allow users to create, view, update, and archive promises. Build the main dashboard.

## Scope
- Promise creation form.
- Promise list (active + archived).
- Edit and archive actions.
- Dashboard layout and UX.

## Dependencies
- Step 3 completed (auth).
- Step 2 completed (database schema).

## Tasks
- Build a dashboard page that lists active promises.
- Create a promise form with fields:
  - title
  - reminder_time
  - tone_preference
- Implement CRUD operations using server actions.
- Add ability to deactivate/archived promises (soft delete).
- Show empty state when no promises exist.

## Acceptance Criteria
- Users can create, edit, archive, and view promises.
- All queries are scoped to the authenticated user.
- Dashboard UI feels motivating and friendly.

## Notes / Constraints
- Keep UI fun and emotionally engaging.
- Avoid tables without personality.
