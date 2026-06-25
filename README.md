# Focus Hub

## Quick start

1. `npm install`
2. Copy `backend/.env.example` → `backend/.env`
3. Start MongoDB
4. `npm run seed`
5. `npm run dev` → open `http://localhost:3001`

## Roles

| Role | Access |
|------|--------|
| **student** | Student Hub (`main.html`) |
| **teacher** | Curriculum studio (`teacher.html`) — **only assigned subjects** |
| **sub_admin** | Admin console (`admin.html`) — no role promotion |
| **admin** | Full admin console + user/role management |

### Setup commands

```bash
npm run make-admin -- you@email.com      # main admin
npm run make-teacher -- teacher@email.com # teacher role
```

Or use `.env` lists (applied on login):

```env
MAIN_ADMIN_EMAILS=you@school.com
SUB_ADMIN_EMAILS=helper@school.com
TEACHER_EMAILS=chem@school.com,bio@school.com
```

## Admin console (`admin.html`)

- **Not linked** on public home/login pages (security by obscurity + auth).
- Left sidebar: **Admin Dashboard**, **Student Mode** (iframe → `main.html`), **Teacher Mode** (iframe → `teacher.html`).
- Dashboard tabs: **Statistics**, **Students**, **Teachers**, **Sub-Admins**.
- **Teachers tab**: assign subjects (e.g. `Chemistry, Biology`) — each teacher can only edit those subjects.

## Per-teacher subjects

1. Main admin opens **Admin → Teachers**.
2. Enter subjects comma-separated → **Save**.
3. Teacher logs in → Teacher portal shows **only** those subjects.
4. Publishing merges changes into the global curriculum without touching other subjects.

## Security notes

- Do not link `admin.html` or `teacher.html` on public pages.
- `/api/users` and `/api/admin/*` require an admin email.
- Teachers without assigned subjects cannot publish curriculum.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server |
| `npm run seed` | Seed curriculum |
| `npm run make-admin` | Promote main admin |
| `npm run make-teacher` | Promote teacher |
