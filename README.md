# Pockit

Personal, single-user iOS expense tracker built for extremely fast expense capture. No authentication, no multi-user support.

## Entry points

All three entry points will feed into the same backend API and PostgreSQL database:

1. **Siri / Apple Shortcuts** → Swift `AppIntent` → `POST /api/expenses`
2. **iPhone Back Tap** → Apple Shortcut → Swift `AppIntent` → `POST /api/expenses`
3. **Pockit iOS app** → React Native (Expo Dev Build) → `POST /api/expenses`

## Project structure

```text
Pockit/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma.config.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       └── server.ts
└── mobile/
    └── README.md
```

## Tech stack

- **Backend**: Node.js, Express 5, TypeScript, Zod, Prisma 7 (`@prisma/adapter-pg` + `pg`)
- **Database**: PostgreSQL (recommended free host: [Neon](https://neon.tech))
- **Mobile (Phase 1)**: React Native, TypeScript, Expo Development Build (`expo-app-intents` + Swift App Intents)

## Setup (backend)

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL (Neon or local Postgres)
npm run db:generate
npm run db:migrate
npm run dev
```

Health check:

```bash
curl http://localhost:3000/health
```

## Security notes

- No authentication / JWT / `users` table (single-user personal app).
- Keep `DATABASE_URL` and secrets in `backend/.env`; never expose database credentials to the mobile app.
- All API input will be validated with Zod.
- Use HTTPS in production.

## Status

Initial setup complete (backend scaffold, Prisma 7 config, initial schema, `.env.example`). Expense API routes, mobile app UI, and Siri/Shortcuts App Intents are not implemented yet.
