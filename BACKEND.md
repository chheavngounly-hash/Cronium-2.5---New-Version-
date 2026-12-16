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

Still sample or in-browser only (same as the prototype):
- Nests (servers and channels), communities, events, notifications, Earn Nests rewards, premium plans, calls and the encryption screen.
- Sample posts and sample people from the prototype; chats with sample people still get the prototype's automatic replies.

Known limits:
- Photos are stored inside the database as compressed data. For heavy use, move them to object storage (for example S3 or R2).
- Video uploads, voice notes and non-photo file attachments are not supported yet and show a clear message.
- The feed loads the newest 50 real posts.
