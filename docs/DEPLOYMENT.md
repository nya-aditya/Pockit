# Pockit Backend Production Deployment (Render + Neon)

## 1. Existing Neon PostgreSQL database

Already provisioned and verified:

- **Project:** `dark-snow-88222913`
- **Branch:** `br-proud-term-br9axqvh`
- **Region:** AWS Singapore
- **Database:** `neondb` (PostgreSQL 18)
- **Schema:** `expenses` table, `Category` enum (all 8 values), required indexes — verified

> **Note:** Keep `DATABASE_URL` strictly in Render's environment variables. Never commit it or expose it to `mobile/`.

## 2. Deploy `backend/` on Render

A Render Blueprint is included at [render.yaml](../render.yaml). Either connect the repo via **New → Blueprint** or create a **New → Web Service** manually with:

| Setting | Value |
| --- | --- |
| Repository | `https://github.com/nya-aditya/Pockit.git` |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | `Node` |
| Region | `Singapore (Southeast Asia)` *(matches Neon)* |
| Instance Type | `Free` |
| Build Command | `npm ci --include=dev && npm run db:generate && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Environment variables:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `TZ` | `Asia/Kolkata` |
| `DATABASE_URL` | `<paste your Neon neondb connection string>` |

> Do **not** set `PORT` manually — Render injects `PORT` automatically and `backend/src/server.ts` binds to `0.0.0.0:${PORT}`.
>
> `--include=dev` ensures `prisma`, `typescript`, and `@types/*` are installed during the build even with `NODE_ENV=production`.
>
> `startCommand` intentionally uses `npm start` (not `npm run db:deploy`) because the Neon `expenses` table already exists. If future migrations are added and `_prisma_migrations` is not yet baselined on Neon, run `npx prisma migrate resolve --applied 20261226184928_init` once against Neon first.
>
> `/health` intentionally skips querying PostgreSQL so Neon can scale to zero and conserve free compute hours.

## 3. Verify the deployed API

Replace `<RENDER_URL>` with your HTTPS URL (e.g. `https://pockit-api.onrender.com`):

```bash
curl -fsS https://<RENDER_URL>/health
curl -fsS https://<RENDER_URL>/api/expenses/summary
```

## 4. Connect mobile & Apple App Intents to HTTPS

1. Set `EXPO_PUBLIC_API_BASE_URL=https://<RENDER_URL>` in `mobile/.env` (or EAS env).
2. Set `expo.ios.infoPlist.PockitAPIBaseURL` in `mobile/app.json` to `https://<RENDER_URL>`.
3. Rebuild the native iOS app from `/Users/aditya/Developer/Pockit/mobile`:

```bash
npx expo prebuild -p ios
npx expo run:ios
```
