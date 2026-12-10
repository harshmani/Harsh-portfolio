# MongoDB and Vercel setup

## 1. Rotate the Atlas database password

The connection credentials shared in chat should be considered exposed. Create a new Atlas database-user password before connecting this project. Keep the new connection URI in `.env.local` and Vercel Environment Variables only; do not commit it or paste it into source files.

## 2. Configure local environment

Copy `.env.example` to `.env.local`, then set:

- `MONGODB_URI` to the newly generated Atlas connection URI.
- `MONGODB_DB_NAME` to `my-portfolio` (or the database name you chose in Atlas).
- `JWT_SECRET` to a long random secret.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) to your admin credentials.
- `NEXT_PUBLIC_SITE_URL` to the deployed site URL when ready.

The MongoDB driver requires Node.js 20.19 or newer.

## 3. Import the backup and current uploads

With the backup file and current project uploads available locally, run:

```powershell
npm run migrate:mongodb -- --backup "C:\Users\Harsh\OneDrive\Desktop\portfolio-backup-2026-12-10.json"
```

The importer writes the ten portfolio collections to MongoDB and existing images, audio, and `uploads/resume.pdf` to MongoDB GridFS. It stops without replacing portfolio records if `portfolio_state` already contains data. If interrupted while importing files, it can be run again; existing asset filenames are skipped.

## 4. Verify locally

```powershell
npm run dev
```

Check the home page, Admin profile/projects/notes, contact messages, resume download, image/audio uploads, and backup export. New content changes and uploads are persisted in MongoDB.

## 5. Deploy to Vercel

1. Import the GitHub repository into Vercel as a Next.js project.
2. Add `MONGODB_URI`, `MONGODB_DB_NAME`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), and `NEXT_PUBLIC_SITE_URL` to the Vercel project’s Environment Variables. Apply them to Production and Preview as needed.
3. Deploy after the environment variables are set. The app uses MongoDB for editable portfolio content and GridFS for Admin-uploaded media and résumé files.
