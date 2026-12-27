# Pockit Backend Production Deployment (Neon + HTTPS)

## 1. Create a free Neon PostgreSQL database

1. Go to [neon.tech](https://neon.tech) and sign in.
2. Create a project named `pockit` (PostgreSQL, nearest region such as AWS Singapore `ap-southeast-1`).
3. Copy the pooled or direct connection string (`postgresql://USER:PASSWORD@ep-xxx.../neondb?sslmode=require`).

> **Note:** Keep `DATABASE_URL` strictly on the backend host. Never put it in `mobile/`.

## 2. Deploy `backend/` to a Node.js HTTPS host

Recommended free/simple options: **Render** (Web Service) or **Railway**.

Configure the service:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Build Command | `npm ci && npm run db:generate && npm run build` |
| Start Command | `npm run db:deploy && npm start` |
| Health Check Path | `/health` |

Environment variables:

```env
NODE_ENV=production
PORT=3000
TZ=Asia/Kolkata
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxx.neon.tech/neondb?sslmode=require"
```

> Setting `TZ=Asia/Kolkata` ensures default `expenseDate` and `todayTotal` align with IST instead of UTC.
> `/health` intentionally avoids querying PostgreSQL so Neon can scale to zero and conserve free compute hours.

## 3. Verify the deployed API

Replace `<API_URL>` with your HTTPS URL:

```bash
curl -fsS https://<API_URL>/health
curl -fsS https://<API_URL>/api/expenses/summary
```

## 4. Point the mobile app & App Intent at HTTPS

1. Set `EXPO_PUBLIC_API_BASE_URL=https://<API_URL>` in `mobile/.env` (or EAS env).
2. Set `expo.ios.infoPlist.PockitAPIBaseURL` in `mobile/app.json` to `https://<API_URL>`.
3. Rebuild the native iOS app from `~/Developer/Pockit/mobile`:

```bash
npx expo prebuild -p ios
npx expo run:ios
```
