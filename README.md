This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Student & mentor portal (`/app`)

The marketing site and the learning portal ship as one Next.js app.

- **Live at** `www.edzoro.com/app` and at the root of `app.edzoro.com` (the
  middleware rewrites the host to `/app/*`).
- **Demo logins** (seeded on first run):
  - Student — `aarav@student.edzoro.com` / `edzoro123`
  - Mentor — `priya@edzoro.com` / `edzoro123`
  - Admin — `admin@edzoro.com` / `edzoro123`
- **Accounts**: students self-sign up at `/app/signup`, verify their email, and
  stay `pending` until the admin approves them and assigns a mentor. The admin
  console at `/app/admin` can create, read, update and delete both student and
  mentor accounts, reset passwords, verify emails, and open a full per-account
  view of classes, homework, papers, attempts, doubts and read-only messages.
  Teachers only ever see their assigned roster.
- **Email verification & password reset**: signup sends a one-time verification
  link; `/app/forgot-password` sends a one-time reset link that expires in 60
  minutes. Resetting a password signs out every existing session for that
  account. Tokens are stored only as SHA-256 hashes and are single-use. Without
  an email provider the site shows a generic success message and the admin can
  mark an email verified manually; preview links are only shown in development
  or when `EDZORO_EMAIL_PREVIEW=1` is explicitly set on a trusted host.
- **Routes**: `/app/dashboard`, `/app/classes`, `/app/teacher`, `/app/recordings`,
  `/app/homework`, `/app/tests`, `/app/doubts`, `/app/library`,
  `/app/notifications`, `/app/progress`, `/app/schedule`, `/app/intelligence`,
  `/app/messages`, plus the mentor console at `/app/teacher-console` (papers,
  class scheduler, homework), the admin console at `/app/admin`, and the
  class-wise resource manager at `/app/admin/library`.
- **Tests & mocks**: teachers build MCQ and written papers, choose students,
  set an opening/due window and attempt limit. Students see only assigned papers;
  MCQs are marked instantly, written answers go to the mentor's grading sheet,
  and results show chapter analysis, real class average and attempt history.
- **Doubt centre**: photo upload, chapter/topic tags, an instant deterministic
  "Edzoro AI" explanation from the chapter library, mentor replies with text or
  images, and a resolved state.
- **Notification centre**: homework, class, test, message, reschedule,
  attendance, doubt and library updates, with mark-all-read and per-category
  preferences.
- **Resource library**: class-wise formula sheets, revision notes, important
  questions and worksheets; search, chapter/type filters, bookmarks, in-app
  reader and download. Admins publish resources per class from
  `/app/admin/library`; students only see their own grade, and mentors only see
  the grades on their roster. Mentors can also publish text resources or upload
  PDFs/images for a class they teach.
- **Weekly schedule**: each student's weekly class/practice/rest slots are
  assigned by an admin from the student's account page
  (`/app/admin/users/[id]`). The schedule page reads only that student's slots;
  new students start empty until the admin adds a plan.
- **Data**: Postgres when `DATABASE_URL` is set (the production compose stack
  runs a `postgres:16-alpine` service); otherwise a local JSON store at
  `EDZORO_DATA_DIR`. The portal document is one JSONB row guarded by a row lock,
  so concurrent writes are serialised. Uploaded images and PDFs still live in
  `$EDZORO_DATA_DIR/uploads` and are served through `/app/api/uploads/[name]`.
  Both stores reseed the demo cohort on first run; deleting the Postgres volume
  or the JSON file resets it.
- **Sessions**: HMAC-signed, httpOnly cookie. Set `EDZORO_SESSION_SECRET` on the
  host for production.
- **Live classes**: the mentor pastes a Meet/Zoom/custom `http(s)` link per
  session; only assigned students see it. After a session ends the mentor marks
  present/missed, which feeds attendance in Edzoro Intelligence.
- **Edzoro Intelligence**: a deterministic engine (`lib/app/intelligence.ts`)
  that scores readiness, predicts a board score, picks focus chapters and builds
  a weekly plan from real attempts, graded homework, attendance and class
  activity — no seeded performance numbers. No external AI keys required. The
  doubt-centre first explanation (`lib/app/doubtAI.ts`) follows the same
  deterministic approach.

### Transactional email (verification and reset links)

Set **one** provider in the host `.env` (or in the systemd unit env):

```bash
# Resend (recommended; HTTP API, no extra dependency)
RESEND_API_KEY=re_...
EDZORO_EMAIL_FROM='Edzoro <no-reply@send.edzoro.com>'
EDZORO_APP_URL=https://app.edzoro.com

# or Postmark
# POSTMARK_SERVER_TOKEN=...
# POSTMARK_MESSAGE_STREAM=outbound
```

The sender domain must be verified with the provider. Use a **subdomain** such
as `send.edzoro.com` for the provider's SPF/DKIM records so the existing Google
Workspace MX and the `v=spf1 include:secureserver.net -all` record at the apex
keep working. Production uses the verified `send.edzoro.com` sender; its DKIM,
SPF/MX and return-path CNAME records live in the `edzoro.com` zone. Then restart:

```bash
cd /srv/edzoro && podman compose up -d
```

Until a provider is configured, signups remain unverified and password reset is
unavailable; an admin can still verify a student from `/app/admin/users/<id>`.

### `app.edzoro.com`

Configured for the `nuc` tunnel:

1. Cloudflare DNS → `CNAME app` → `8ea2f0fd-6356-476c-a6e4-5c7a850808f9.cfargotunnel.com`
   (proxied).
2. Tunnel → public hostname `app.edzoro.com` → `http://localhost:8081`.
3. Nothing to change in code: the middleware rewrites the host to `/app/*`, so
   `/` redirects to `https://app.edzoro.com/login`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy (self-hosted, Cloudflare Tunnel)

The site runs on the same NUC as [pte.edzoro.com](https://github.com/lordlokion/pte),
behind the existing `cloudflared` tunnel — no inbound ports, TLS terminates at
Cloudflare.

1. **Container** — the `Dockerfile` builds a Next.js standalone server
   (`output: "standalone"` in `next.config.ts`); `compose.yml` publishes it on
   `127.0.0.1:8081` (loopback only).
2. **Cloudflare** — under *Zero Trust → Networks → Tunnels → nuc → Public
   Hostname*, add `edzoro.com` and `www.edzoro.com`, each with service
   `http://localhost:8081`. Cloudflare creates the DNS records (the apex CNAME
   is flattened automatically).
3. **Boot** — from the server:

   ```bash
   git clone https://github.com/lordlokion/edzoro /srv/edzoro
   cd /srv/edzoro && EDZORO_SESSION_SECRET='…' EDZORO_DB_PASSWORD='…' podman compose up -d --build
   sudo install -m 644 deploy/edzoro.service /etc/systemd/system/edzoro.service
   sudo systemctl daemon-reload && sudo systemctl enable --now edzoro
   ```

4. **Updates** — `cd /srv/edzoro && git pull && podman compose up -d --build`.

### Live status

| URL | Route | Status |
|---|---|---|
| <https://edzoro.com> | tunnel `nuc` → `http://localhost:8081` | ✅ live |
| <https://www.edzoro.com> | tunnel `nuc` → `http://localhost:8081` | ✅ live |
| <https://app.edzoro.com> | tunnel `nuc` → `http://localhost:8081` (portal) | ✅ live |
| <https://pte.edzoro.com> | tunnel `nuc` → `http://localhost:8080` (other repo) | ✅ live |

DNS notes: the apex and `pte` CNAMEs were auto-created by the tunnel routes;
`www` had leftover A/AAAA records pointing at Cloudflare IPs (Error 1000) that
blocked auto-creation — they were deleted and replaced with a proxied CNAME to
`8ea2f0fd-6356-476c-a6e4-5c7a850808f9.cfargotunnel.com`.
