# Brief — Admin analytics dashboard

- **What:** One admin-only Overview screen at `/admin` inside the existing Veflix (movielist) app.
- **Stack:** Match the project: Next.js 15 Pages Router, JavaScript, Tailwind v4, Prisma on MongoDB, NextAuth v4 (credentials, JWT).
- **Who it's for:** The site admin. Access is limited to emails listed in the `ADMIN_EMAILS` env var; everyone else gets a 404.
- **It answers three questions at a glance:**
  1. How many users do I have? (total registered users and signup growth over time)
  2. How many are active? (daily / weekly / monthly active users, based on `lastSeenAt`)
  3. Is the site growing? (new signups and logins per day, compared with the previous period)
- **Data sources:** new `LoginEvent` log (successful and failed logins), `User.lastLoginAt`, `User.lastSeenAt` (updated at most once a day per user), `User.createdAt`.
- **Login and activity numbers start from the day tracking goes live.** Signup history is available from `createdAt`.
- **Colours and type:** the app's existing tokens in `src/styles/globals.css` (dark zinc neutrals, Veflix red accent, TikTok Sans).
- **Images:** none needed; charts and numbers only.
- **No primary visitor action** (internal dashboard).
