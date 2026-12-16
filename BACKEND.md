# Cronium backend: setup and status

## What runs where
- **Front end:** React 19 + Vite, served by the same Express server in production.
- **Server:** Express 5 (`server.ts`, `server/`), PostgreSQL, live updates over Server-Sent Events (`/api/events`) fanned out with Postgres `LISTEN/NOTIFY`, so it works with more than one server instance.
- **AI features:** the existing Gemini endpoints are unchanged and still need `GEMINI_API_KEY`.

## Run it locally
1. Start PostgreSQL 14+ and create a database (`createdb cronium`).
2. `cp .env.example .env` and set `DATABASE_URL` (and `GEMINI_API_KEY` for AI features).
3. `npm install`
4. `npm run dev` (migrations run on start) and open http://localhost:3000

## Production
- `npm run build` then `npm start` (runs with `NODE_ENV=production`).
- Needs a host that keeps a Node process running (live updates use long-lived connections), such as Railway, Render or Fly. Serverless hosts are not a fit.
- Set `DATABASE_URL`, `DATABASE_SSL=true` if your provider needs it, and serve over HTTPS (cookies are Secure in production).
- `npm run db:migrate` applies migrations on their own if you set `AUTO_MIGRATE=false`.

## Checks
- `npm run typecheck`: front end and server types.
- `npm test`: API tests against a real database. Point `DATABASE_URL` at a database with "test" in its name; the tests empty its tables and refuse to run on any other database.

## What is real and what is still sample data
Real and saved on the server:
- Accounts: sign up, sign in, sign out, password change, list and sign out other devices (httpOnly session cookie, bcrypt passwords, rate-limited sign-in, CSRF origin check).
- Profile: name, headline, bio, organization, photo and the profile settings screen.
- Feed: posts with photos, reactions, saves, shares and reposts, comments with replies and comment reactions, deleting your own posts and comments.
- Follows between real accounts.
- Direct messages between real accounts: inbox, unread counts, read receipts, replies, emoji reactions, edit, delete and photo attachments, all live.
- People search in the inbox includes real accounts.
- Nests: the nests you join, leave, create or clone follow your account; channel messages in a joined nest are shared live with every member who has an account (the prototype's sample history stays above them).
- Events: events you create are visible to everyone; going / not going is saved for created and sample events.
- Notifications: new followers, reactions and comments on your posts, replies to your comments and RSVPs to your events, saved and live; a pop-up for new direct messages.
- Earn Nests and feed milestone progress follows your account.

Still sample or in-browser only (same as the prototype):
- The nest and event catalogues themselves, sample people and their automatic replies, AI matching results, premium plans and checkout, calls and huddles, and the encryption screen.
- Earn Nests rewards are worked out in the browser, so a determined person could change their own progress. Move the rules to the server before rewards carry real value.

Known limits:
- Photos are stored inside the database as compressed data. For heavy use, move them to object storage (for example S3 or R2).
- Video uploads, voice notes and non-photo file attachments are not supported yet and show a clear message.
- The feed loads the newest 50 real posts; the notification list shows the newest 50.
- Nest pictures that only exist in one browser, or are very large, are not saved with the nest.
- Nest member lists in the app still show the prototype's sample members; real members are available from `GET /api/nests/:id/members` but are not shown yet.
