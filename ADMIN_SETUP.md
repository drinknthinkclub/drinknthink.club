# Events administration

## Provisioned services

The initial migration creates the Event table with row-level security enabled and no public Data API policies. All event reads and writes from the UI pass through app/api route handlers using Prisma. Writes require admin authorization and same-origin requests. Public pages query published/cancelled events through the server. Drafts remain private. A public-read `event-covers` bucket holds cover images; server-side secret-key uploads require an authenticated admin first. Do not add anonymous upload policies.

An admin must have `app_metadata.role = "admin"` in Supabase Auth. User-editable user_metadata is never used for authorization. The selected admin account has been invited separately. No public signup exists. Configure Supabase Auth's Site URL as https://drinknthink.club and allow https://drinknthink.club/admin/login as a redirect URL. After deploying this version, follow the invitation email to choose a password (12+ characters), then visit /admin/login. If the invite expired, send a password recovery email from Supabase Auth with this same redirect URL. Supabase invitation/recovery links use their normal implicit token redirect; the login page consumes the session and removes the tokens from the address bar.

## Local configuration

Use .env.example for variable names. Never commit credentials. DATABASE_URL is the application Postgres connection; DIRECT_URL should be a working direct or session-pooler connection for migrations. This project's direct hostname could not resolve locally; migration was successfully applied through the existing pooler host on port 5432. Obtain connection strings from Supabase's Connect dialog; use session pooling for migration commands, not transaction pooling.

Commands:

```
npm ci
npm run db:generate
npm run db:deploy
npm run typecheck
npm run lint
node --experimental-strip-types --test tests/*.test.mjs
npm run build
```

Run migration deployment from an environment with the configured migration connection. No dev or production server is started by these commands.

## Amplify

Configure SUPABASE_PROJECT_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, and DATABASE_URL as Amplify environment variables for main. Build configuration writes only this explicit allowlist into the server deployment environment; none use NEXT_PUBLIC_. Keep access to build artifacts restricted because the server needs these credentials. prisma generate runs on npm install. Apply future migrations with `npm run db:deploy` before deploying code that depends on them. Do not use prisma db push against production.

## Event workflow

Go to /admin/dashboard, choose Add event, enter details and upload a JPEG/PNG/WebP under 4 MB. Times are entered and displayed in Asia/Kolkata (IST), stored in UTC. Prices are stored as integer paise. Amenities are affirmative claims; select only those provided at the venue.

Draft events do not appear publicly. Publishing requires an HTTPS booking link and a cover. Published events appear on /events and /tickets, with individual /events/[id] pages. Cancelled events remain visible with booking disabled. Past events also disable booking. Capacity is informational, not a live remaining-seat count. Manually mark sold out when needed. Booking mode is currently EXTERNAL; INTERNAL is reserved in the database but cannot be enabled in the editor. No checkout, payment processing, reservations, orders, or ticket issuing is implemented.

Smoke test after deployment: verify signed-out /admin/dashboard redirects to login; a non-admin account cannot mutate events; invite/login works; create a draft and confirm its public URL returns 404; publish it and check listings and booking destination; verify sold-out/cancelled states disable booking; upload and view a cover on mobile. Automated checks do not replace browser testing; no server was started during implementation.

## Events REST API

All responses use JSON with Cache-Control: private, no-store. Supabase is used only for authentication and image storage, not event-table queries. Authentication still uses Supabase-backed login/logout server actions.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | /api/events | Public | Published and cancelled events; never drafts |
| GET | /api/events/[id] | Public | One published/cancelled event; otherwise 404 |
| POST | /api/events | Admin | Create event |
| PUT | /api/events/[id] | Admin | Replace editable event fields |
| DELETE | /api/events/[id] | Admin | Permanently delete event after UI confirmation |
| GET | /api/admin/events | Admin | All events including drafts |
| GET | /api/admin/events/[id] | Admin | Fetch an event for editing |

POST and PUT accept multipart/form-data with the editor's fields and optional cover File. POST requires a cover; PUT retains the current image if no new file is supplied. Dates must include their UTC offset, amenities are repeated fields, price is INR, soldOut is 'on' when checked. Writes require an Origin header matching the request origin and an authenticated admin cookie. Request size is capped at 6 MiB, images at 4 MiB. API errors return { error } with 400/401/403/404/413/415/500 status codes. Successful writes return { event }; public list returns { events }; delete returns { deleted: true }. The public pages and admin editor fetch these endpoints with loading and error feedback. Deleting an event retains its existing image in storage; do not delete the shared bucket.

## Editor and multiple booking platforms

The editor uses shadcn/ui controls with custom accessible Select menus, section navigation, a cover preview, publishing controls, and reduced-motion-aware CSS transitions. Add up to ten booking links with a button label and HTTPS destination. Publish requires at least one complete valid link. Existing single URLs are migrated into a named link; bookingUrl remains a compatibility mirror of the first link. The API accepts bookingLinks as a JSON-encoded array in multipart form data, e.g. [{"label":"Book on platform","url":"https://example.com/tickets"}]. All links are validated on the server.

Apply migration 202612210002_booking_links before deploying this version to another database. Local migration is applied. Tailwind uses the installed Next.js version's recommended @tailwindcss/turbopack loader. Its utilities are loaded without Preflight so the existing public-site CSS retains its browser defaults.
