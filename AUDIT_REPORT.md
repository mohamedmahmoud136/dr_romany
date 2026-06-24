# Science Smart Portal Audit Report

Date: 2026-06-24

## 1. Architecture Report

The project is a pnpm workspace with a React/Vite frontend, an Express API backend, Drizzle/PostgreSQL database schema packages, generated API client/spec packages, scripts, and a separate static `vanilla-portal` prototype.

- Frontend app: `1-config-files/artifacts/science-portal`
- Backend API: `lib/api-server`
- Database/schema: `lib/db`
- Generated/react API client packages: `lib/api-client-react`, `lib/api-zod`, `lib/api-spec`
- Utility scripts and smoke tests: `scripts`
- Static prototype/demo: `vanilla-portal`

The active app is the Vite + Express + PostgreSQL stack. The `vanilla-portal` directory uses static data and direct DOM rendering; it should be treated as a prototype unless intentionally revived.

## 2. Issues Found

- Backend production build failed with standalone `tsc` due workspace TypeScript/package-resolution and duplicate Drizzle type instances.
- `/api/admin/reports/summary` returned `500` because `meetingsTable` and `votingItemsTable` were used without imports.
- `/api/faculty/students` returned `403` for Admin Reports because the route allowed only `faculty`.
- Frontend called `/api/question-bank`, while backend exposed `/api/questions`.
- Shared complaint/reservation pages called non-existent `/api/admin/complaints/...` and `/api/admin/reservations/...` status endpoints.
- Reservation cancel UI called a non-existent DELETE endpoint.
- Faculty meeting scheduling UI posted to an admin-only endpoint.
- Login UI still depended on legacy mock-auth fallback and stale error object shape.
- Bad JSON request bodies returned `500` instead of `400`.
- Auth middleware trusted JWT payloads without verifying the user was still active.
- CORS was open by default without an environment-controlled production allowlist.
- Test scripts used old credentials, old payload shape, and Arabic/mojibake assertions.
- Playwright browser binaries were missing.
- `.env` contains live database credentials and a weak development JWT secret; rotate these before production use.
- Frontend production build still emits sourcemap warnings and a large chunk warning.

## 3. Fixes Applied

- Removed legacy mock users and mock login fallback from `AuthContext`.
- Added structured `ApiClientError` with HTTP status and response data.
- Updated login error handling to use the new API error status.
- Added proper malformed JSON handling in centralized error middleware.
- Added active-user verification to auth middleware.
- Added configurable CORS via `CORS_ORIGIN`.
- Added `API_PORT`, `CORS_ORIGIN`, `JWT_SECRET`, and `VITE_API_URL` to `.env.example`.
- Added `/api/question-bank` backend alias.
- Allowed admin access to `/api/faculty/students`.
- Fixed missing report imports.
- Changed complaint/reservation update calls to real backend routes.
- Changed reservation cancel to status update and allowed users to cancel their own reservations.
- Allowed faculty/admin to create meetings and fixed faculty meeting date payload.
- Updated smoke tests and Playwright UI test.
- Installed Playwright Chromium binaries.
- Replaced backend production build with an esbuild CommonJS bundle and verified `pnpm run build`.
- Made backend `.env` loading work in both source and bundled runtime.

## 4. Backend Implementation Summary

The backend is an Express REST API with JWT auth, role middleware, Zod validation in controllers, centralized error handling, PostgreSQL/Drizzle access, and production bundling through esbuild.

Key runtime routes:

- `GET /api/healthz`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/public/stats`
- `GET /api/public/decisions`
- `GET/POST /api/requests`
- `GET/POST /api/complaints`
- `GET/POST/PATCH /api/reservations`
- `GET/POST/PATCH /api/meetings`
- `GET/POST /api/voting`
- `GET/POST/PUT/DELETE /api/questions`
- `GET/POST/PUT/DELETE /api/question-bank`
- `GET/POST/PATCH/DELETE /api/decisions`
- `GET/PATCH /api/notifications`
- `GET /api/student/stats`
- `GET /api/student/courses`
- `GET /api/faculty/stats`
- `GET /api/faculty/students`
- `GET /api/employee/stats`
- `GET /api/admin/*`
- `GET/POST/PATCH/DELETE /api/courses`

## 5. API Documentation

Authentication uses `Authorization: Bearer <JWT>` for protected routes. Login body:

```json
{
  "identifier": "admin@sciencesmart.com",
  "password": "Admin@1234"
}
```

Main role permissions:

- Public: health, public stats, published public decisions.
- Student: own dashboard, courses, requests, complaints, reservations.
- Employee: own dashboard, requests, complaints, reservations.
- Faculty: meetings, voting, question bank, students, courses.
- Admin: users, approvals, reports, decisions, meetings, all complaints/reservations, courses.

Validation is implemented with Zod in controllers. Malformed JSON now returns `400`.

## 6. Database Design Summary

The schema is in `lib/db/src/schema` and includes:

- `users`
- `student_profiles`
- `faculty_profiles`
- `employee_profiles`
- `requests`
- `complaints`
- `complaint_timeline`
- `reservations`
- `meetings`
- `meeting_attendees`
- `voting_items`
- `votes`
- `question_bank`
- `decisions`
- `notifications`
- `activity_log`
- `courses`
- `enrollments`

Core relationships reference `users.id` and use cascades on profile/attendee-style dependent records where defined. Drizzle schema push is available through `pnpm --filter @workspace/db push`.

Recommended next DB hardening:

- Add explicit indexes for frequent filters: `users.email`, profile codes, `user_id`, status fields, created-at ordering fields.
- Add unique constraints for enrollments and votes to prevent duplicates.
- Introduce migration files instead of relying only on `drizzle-kit push`.

## 7. Test Results

Passed:

- `pnpm run typecheck`
- `pnpm run build`
- `node scripts/test-api.js`
- `node scripts/test-all-logins.js`
- `node scripts/test-ui.js`
- Production bundle smoke on `API_PORT=4002`: login `200`, admin report summary `200`
- Endpoint smoke on live dev API: health/public/auth/admin/faculty/complaints/reservations/meetings/voting/decisions/notifications/courses all returned expected `200` for admin where applicable.

Build warnings remaining:

- Vite sourcemap warnings for several UI components.
- Frontend JS chunk is larger than 500 kB after minification.

## 8. Production Readiness Assessment

Current status: improved and locally verified, but not fully production-ready until the remaining security and operational items are handled.

Ready:

- Local dev run path works.
- Backend has a verified production bundle path.
- Frontend production build succeeds.
- Auth, admin reports, and main protected endpoints are working.
- Browser login smoke passes.

Not ready until fixed outside code:

- Rotate the exposed `DATABASE_URL` and replace `JWT_SECRET` with a long random secret.
- Configure `CORS_ORIGIN` to the real frontend domain in production.
- Move from schema push to controlled migrations.
- Add broader role-specific E2E coverage with seeded test users.
- Address large frontend bundle with code splitting.
- Decide whether `vanilla-portal` is a maintained product or archive/remove it from deployment scope.
