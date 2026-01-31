# Step 5 — Daily Check-ins & Streak Logic

## Goal
Enable users to mark promises as kept/broken daily and calculate streaks and stats.

## Scope
- Daily check-in UI.
- Streak calculation logic.
- Stats summary on dashboard.
- Realtime updates for check-ins.

## Dependencies
- Step 4 completed (promises CRUD).

## Tasks
- Create a daily check-in UI for each promise (Kept ✅ / Broke ❌).
- Write server actions to insert check-in records.
- Compute streaks based on consecutive kept days.
- Display stats (current streak, longest streak, total kept/broken).
- Subscribe to Supabase Realtime for instant UI updates.

## Acceptance Criteria
- Users can check in daily per promise.
- Streaks update correctly after each check-in.
- UI reacts instantly to check-ins.

## Notes / Constraints
- Streak logic must be deterministic and explainable.
- Never fake or inflate streaks.
