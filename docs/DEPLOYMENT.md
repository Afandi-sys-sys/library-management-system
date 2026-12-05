# Deployment Guide

## Prerequisites
- PostgreSQL database with network access from the API host.
- Backend host supporting Node.js 24 (or the version pinned by the project).
- Static frontend host such as Vercel or Netlify.
- Production environment variables configured in the hosting dashboards.

## Backend
Root directory: `api`.

Build command:
```bash
npm ci
npx prisma generate
npm run build
```

Start command:
```bash
npx prisma migrate deploy
npm run start:prod
```

Required environment:
- `DATABASE_URL`: production PostgreSQL connection string.
- `JWT_SECRET`: cryptographically random secret, never committed.
- `CORS_ORIGIN`: exact deployed frontend origin.
- `PORT`: supplied by the hosting platform when applicable.
- `NODE_ENV=production`.

Optional observability credentials: `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET`. Do not deploy placeholder credentials.

## Frontend
Root directory: `client`.

Build command: `npm install --no-audit --no-fund && npm run build`.
Output directory: `dist`.
Set `VITE_API_URL` to the deployed API origin (without a trailing slash).

## CORS and routing
Configure the API to allow only the deployed frontend origin in production. Configure the static host to rewrite SPA routes to `index.html` so direct navigation to nested React routes works.

## Release verification
1. Check the API root endpoint.
2. Register and log in with a test patron.
3. Browse and search the catalog.
4. Add a book to the reading list.
5. Submit a borrowing request and process it as a librarian.
6. Create a study-space booking and verify an overlapping booking is rejected.
7. Confirm a workflow notification appears and can be marked read.
8. Verify logout and protected-route behavior.
9. Inspect server logs and CI results.

Never run `prisma migrate dev` against production. Production uses only committed migrations with `prisma migrate deploy`.
