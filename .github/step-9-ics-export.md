# Step 9 — Calendar Export (.ics)

## Goal
Allow users to export promises as recurring calendar events.

## Scope
- Server-side .ics file generation.
- Daily recurring event with reminder time.
- Motivating description content.

## Dependencies
- Step 4 completed (promises CRUD).

## Tasks
- Create server route/action to generate .ics files.
- Ensure event repeats daily and matches reminder time.
- Include motivational description text in the event.
- Add "Download .ics" button per promise.

## Acceptance Criteria
- Users can download an .ics file per promise.
- File imports correctly in calendar apps.
- Event repeats daily at the correct time.

## Notes / Constraints
- Must be server-side generation only.
- No external calendar APIs.
