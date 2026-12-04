# Harsh Mani Singh — Director's Cut (Next.js Edition)

Full-stack portfolio built with **Next.js App Router**, **Tailwind CSS v4**, **Framer Motion**, **Redux Toolkit**, and **Ant Design**, backed by **AES-256-GCM encrypted JSON files** via Next.js Route Handlers. No external database required.

## Local Development

```bash
npm install
npm run dev
```

- **Site:** http://localhost:3000
- **Admin Console:** http://localhost:3000/admin
- **Admin Login:** http://localhost:3000/admin/login

Default admin credentials in `.env.local` (copied from `.env.example` or auto-generated on first boot): **admin / changeme**. Change `ADMIN_PASSWORD` (or set `ADMIN_PASSWORD_HASH`) before deploying.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, SSR + Route Handlers) |
| Styling & UI | Tailwind CSS v4, Framer Motion, Lucide React |
| State | Redux Toolkit |
| Admin Panel | Ant Design (`@ant-design/nextjs-registry`) |
| Storage | AES-256-GCM Encrypted JSON (`data/*.enc`, seeded from `seed/*.json`) |
| Auth | JWT (`HttpOnly` cookie + Bearer header) + bcryptjs |
| Uploads | Resume PDF (`uploads/resume.pdf`) & Images (`uploads/images/*`) |

## Admin Capabilities

- **Profile, Theme & Labels** (`/admin/profile`): Identity, portrait photo upload or URL, Hero metrics/CTAs/HUD tags, About/Footer copy, SEO title/description, palette colors, Day/Night auto-schedule, kinetic background phrases, socials, and education.
- **Sections & Headings** (`/admin/sections`): Show/hide all 9 sections and customize every section's divider label, eyebrow, heading title, and intro copy.
- **Achievements, Skills, Experience, Projects** (`/admin/achievements`, `/admin/skills`, `/admin/experience`, `/admin/projects`): Full CRUD + project image upload + visibility + sub-modules.
- **Anime Vault & Novel Codex** (`/admin/anime`, `/admin/novels`): Manage watched shows, posters, chapters, novels, and page-by-page manuscripts.
- **Resume PDF & Visitor Inbox** (`/admin/resume`, `/admin/messages`): Upload/preview/replace `resume.pdf` and read/manage encrypted visitor inquiries from the Contact form.

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production Next.js server
- `npm run typecheck` — Run TypeScript type check
