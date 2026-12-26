# Pockit

Personal, single-user iOS expense tracker built for ultra-fast expense capture through the app, Siri/Apple Shortcuts, and iPhone Back Tap. No authentication, no multi-user support, no `users` table.

## Architecture

All entry points share one expense model, one Express API, and one PostgreSQL database:

```text
Normal Pockit App (React Native / Expo) ──┐
Siri / Apple Shortcuts (Swift AppIntent) ─┼─→ POST /api/expenses → Express 5 → Prisma 7 → PostgreSQL
iPhone Back Tap → Apple Shortcut ─────────┘
```

## Project structure

```text
Pockit/
├── .gitignore
├── README.md
├── Pockit-Implementation-Plan.md
├── docs/
│   └── APPLE_SHORTCUTS_SETUP.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma.config.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── app.ts
│       ├── db.ts
│       ├── server.ts
│       ├── routes/expenses.routes.ts
│       ├── controllers/expenses.controller.ts
│       ├── services/expense.service.ts
│       ├── schemas/expense.schema.ts
│       ├── middleware/error-handler.ts
│       └── __tests__/expenses.test.ts
└── mobile/
    ├── .env.example
    ├── app.json
    ├── package.json
    ├── app-intents/
    │   ├── AppIntentsSetup.swift
    │   └── AddExpenseIntent.swift
    ├── app/
    │   ├── _layout.tsx
    │   ├── add-expense.tsx
    │   ├── expense/[id].tsx
    │   └── (tabs)/
    │       ├── _layout.tsx
    │       ├── index.tsx        # Dashboard
    │       ├── history.tsx      # Expense History
    │       └── monthly.tsx      # Monthly History
    ├── components/
    │   ├── AmountInput.tsx
    │   ├── CategorySelector.tsx
    │   ├── ExpenseCard.tsx
    │   ├── ExpenseForm.tsx
    │   └── SummaryCard.tsx
    └── lib/
        ├── api.ts
        ├── format.ts
        ├── types.ts
        └── __tests__/format.test.ts
```

## Tech stack

- **Mobile**: React Native `0.88`, TypeScript, Expo SDK `58` (Development Build / CNG), Expo Router, `expo-app-intents`, Swift `AppIntents`
- **Backend**: Node.js, Express 5, TypeScript, Zod 4, Prisma 7 (`@prisma/adapter-pg` + `pg`)
- **Database**: PostgreSQL (recommended free host: [Neon](https://neon.tech))

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Set DATABASE_URL in backend/.env (Neon free tier or local PostgreSQL)
npm run db:generate
npm run db:migrate
npm run dev
```

### Commands

```bash
npm run build   # Compile TypeScript
npm test        # Run API integration tests (uses node:test + local DATABASE_URL)
```

### API endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/api/expenses` | Create an expense (`amount`, `category`, optional `merchant`, `note`, `paymentMethod`, `expenseDate`) |
| `GET` | `/api/expenses` | List expenses (`page`, `limit`, `category`, `date`, `startDate`, `endDate`, `month`, `year`, `search`) |
| `GET` | `/api/expenses/summary` | Monthly & today summary (`month`, `year`, `todayTotal`, `total`, `count`, `categoryBreakdown`, `previousMonthTotal`) |
| `GET` | `/api/expenses/monthly` | 12-month totals for a given `year` |
| `GET` | `/api/expenses/:id` | Get one expense by UUID |
| `PATCH` | `/api/expenses/:id` | Partially update an expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |

Categories: `Food`, `Travel`, `Shopping`, `Education`, `Health`, `Bills`, `Entertainment`, `Other`.

Errors follow a standardized format:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

## Mobile setup

```bash
cd mobile
npm install
cp .env.example .env
# Set EXPO_PUBLIC_API_BASE_URL in mobile/.env (never put DATABASE_URL here)
npx expo prebuild -p ios
npx expo run:ios
```

Typecheck:

```bash
npx tsc --noEmit
```

## Siri, Apple Shortcuts & Back Tap

See [docs/APPLE_SHORTCUTS_SETUP.md](docs/APPLE_SHORTCUTS_SETUP.md) for the full on-device guide.

## Deployment

Deploy `backend/` to any Node.js host with HTTPS:

1. Create a [Neon](https://neon.tech) PostgreSQL database.
2. Set `DATABASE_URL`, `PORT`, and `NODE_ENV=production` on the host.
3. Run `npx prisma migrate deploy`, `npm run build`, and `npm start`.
4. Point `mobile/.env` (`EXPO_PUBLIC_API_BASE_URL`) and `mobile/app.json` (`ios.infoPlist.PockitAPIBaseURL`) to your HTTPS API URL, then rebuild the iOS app.

## Security notes

- No authentication, JWT, or `users` table (single-user personal app).
- Never commit `.env` or expose `DATABASE_URL` to the mobile app.
- All API input is validated with Zod; production errors never leak stack traces or SQL details.
- Always use HTTPS in production.
