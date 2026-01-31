# Step 3 — Authentication (Email / Magic Link)

## Goal
Implement Supabase authentication using email + magic link with secure session handling.

## Scope
- Auth UI (sign-in / sign-up).
- Session handling and protected routes.
- Middleware or server guard for authenticated pages.

## Dependencies
- Step 1 and Step 2 completed.

## Tasks
- Install Supabase client helpers for Next.js.
- Create auth pages (sign-in, callback, sign-out).
- Configure server-side session handling.
- Protect routes (dashboard, promises, check-ins) from unauthenticated access.
- Ensure session persists across refresh and page navigation.

## Acceptance Criteria
- Users can sign up and sign in via magic link.
- Authenticated pages are protected.
- Sessions persist across reloads.

## Notes / Constraints
- Auth must use Supabase Auth only.
- No external identity providers unless explicitly added later.
