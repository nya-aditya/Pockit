# Pockit — Complete Implementation Plan

> **Project:** Pockit  
> **Goal:** Personal, iPhone-first expense tracker with ultra-fast expense capture through the normal app, Siri/Apple Shortcuts, and iPhone Back Tap.  
> **Owner:** Aditya  
> **Architecture:** React Native + Expo Development Build + Swift App Intents + Express 5 + TypeScript + Prisma 7 + PostgreSQL  
> **Database:** Neon PostgreSQL free tier  
> **Scope:** Personal use only — no authentication, users, roles, multi-tenancy, admin, Redis, Docker, Kubernetes, or microservices.

---

## 0. Product Vision

Pockit should make recording an expense almost frictionless.

### Three entry points

```text
                    ┌──────────────────┐
                    │  Normal Pockit   │
                    │       App        │
                    └────────┬─────────┘
                             │
┌──────────────────┐         │         ┌──────────────────────┐
│ Siri / Shortcuts │─────────┼─────────│ iPhone Back Tap     │
└──────────────────┘         │         └──────────────────────┘
                             ▼
                    ┌──────────────────┐
                    │ Expense Creation │
                    │     System       │
                    └────────┬─────────┘
                             ▼
                    ┌──────────────────┐
                    │ Express REST API │
                    └────────┬─────────┘
                             ▼
                    ┌──────────────────┐
                    │ Prisma + Postgres│
                    └──────────────────┘
```

### Core principle

All expense creation methods must ultimately use the **same expense model and backend API**.

Do not create separate storage logic for:

- Normal app
- Siri
- Shortcuts
- Back Tap

---

# 1. Product Scope

## V1 — Must Have

### Expense management

- Add expense
- View expenses
- View individual expense
- Edit expense
- Delete expense
- Category
- Merchant
- Note
- Payment method
- Expense date
- Exact currency amount

### Dashboard

- Today's spending
- Current month's spending
- Number of expenses
- Category breakdown
- Recent expenses
- Monthly comparison

### History

- Current month
- Previous months
- Previous years
- Month navigation
- Year navigation
- Category filtering
- Search/filtering
- Expense details
- Edit/delete

### Quick capture

- Siri
- Apple Shortcuts
- Back Tap
- Fast expense creation

### Infrastructure

- Hosted PostgreSQL
- Prisma
- Express
- Zod
- React Native
- Expo Development Build
- Swift App Intents

---

# 2. Explicitly NOT in V1

Do NOT add:

- Authentication
- Login/signup
- Users table
- JWT
- Roles
- Admin dashboard
- Multi-tenancy
- Redis
- Docker
- Kubernetes
- Microservices
- Payment system
- Subscription system
- AI features
- Complex analytics
- Budgeting
- Recurring expenses
- Bank integrations
- Cloud sync architecture
- Social features

These can be considered later only if there is a real need.

---

# 3. Technology Stack

## Mobile

- React Native
- TypeScript
- Expo Development Build
- Expo Prebuild / CNG
- `expo-app-intents`
- Swift / SwiftUI only where Apple-native functionality is required

Do NOT use Expo Go for the final implementation because App Intents require native compilation.

## Backend

- Node.js
- Express 5
- TypeScript
- Zod
- dotenv

## Database

- PostgreSQL
- Neon free tier

## ORM

- Prisma 7.10.1
- `@prisma/client`
- `@prisma/adapter-pg`
- `pg`

## Development

- npm
- Xcode
- iOS Simulator
- Physical iPhone for final Shortcut/Back Tap testing
- Git/GitHub
- Antigravity

---

# 4. Current Repository State

Current structure:

```text
Pockit/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package-lock.json
│   ├── package.json
│   ├── prisma.config.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   └── server.ts
│   └── tsconfig.json
└── mobile/
    └── README.md
```

Already completed:

- Environment inspection
- Repository initialization
- Backend initialization
- Prisma configuration
- Initial schema
- `.gitignore`
- README
- Health endpoint
- TypeScript compilation
- Prisma generation
- Basic server verification

---

# 5. Git Strategy

Git history is part of the project.

## Rules

Every logical milestone gets its own commit.

Before every commit:

1. Run relevant tests/checks.
2. Run formatting/lint/typecheck where available.
3. Inspect `git diff`.
4. Ensure no `.env` or secrets are included.
5. Ensure no generated junk/build artifacts are included.
6. Commit only related changes.
7. Push after the commit is verified.

Never make one giant commit for an entire phase.

## Conventional Commit Format

Use:

```text
feat:
fix:
chore:
refactor:
test:
docs:
```

## Planned commit sequence

```text
chore: initialize pockit monorepo
chore: initialize express backend
chore: configure prisma and postgresql
feat: add expense database schema
feat: add expense creation api
feat: add expense listing api
feat: add expense detail api
feat: add expense update api
feat: add expense deletion api
test: add expense api tests
docs: document backend api
chore: initialize expo mobile app
feat: build app navigation
feat: build dashboard screen
feat: build add expense screen
feat: build expense history
feat: build expense details screen
feat: build expense edit flow
feat: build monthly expense history
feat: build dashboard analytics
test: add mobile expense flow tests
feat: add apple app intents
feat: add shortcut expense capture
feat: support back tap expense capture
test: verify siri shortcut integration
fix: handle quick capture validation errors
fix: handle network failures
docs: add pockit setup and usage guide
docs: add apple shortcut setup guide
chore: prepare pockit release build
```

Not every commit is mandatory if two very small changes naturally belong together, but avoid unnecessarily large commits.

---

# 6. Phase 1 — Database + Backend Foundation

## Objective

Turn the existing backend skeleton into a working expense API.

---

## Step 1 — Neon Database

Create a Neon PostgreSQL database.

Use the connection string through:

```env
DATABASE_URL="..."
```

Never commit `.env`.

Keep:

```text
backend/.env.example
```

with placeholders only.

### Verification

Run:

```bash
npx prisma validate
npx prisma generate
```

Then create migration:

```bash
npm run db:migrate
```

Verify database connectivity.

### Commit

```text
chore: configure prisma and postgresql
```

---

# 7. Phase 1 Database Model

Initial schema:

```prisma
enum Category {
  Food
  Travel
  Shopping
  Education
  Health
  Bills
  Entertainment
  Other
}

model Expense {
  id            String   @id @default(uuid()) @db.Uuid
  amount        Decimal  @db.Decimal(12, 2)
  category      Category
  merchant      String?
  note          String?
  paymentMethod String?  @map("payment_method")
  expenseDate   DateTime @default(now()) @map("expense_date") @db.Date
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  @@index([expenseDate])
  @@index([category, expenseDate])
  @@map("expenses")
}
```

### Design decisions

Use:

```text
Decimal(12,2)
```

instead of floating point.

Reason:

```text
₹100.10
```

must not become:

```text
100.099999...
```

Use PostgreSQL `DATE` for the expense date.

This avoids unnecessary timezone/day-boundary problems for daily expenses.

Use a native PostgreSQL enum for categories.

No category table is necessary in V1.

---

# 8. Phase 2 — Backend Architecture

Create a clean backend structure.

Target:

```text
backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── db.ts
│   ├── server.ts
│   ├── routes/
│   │   └── expenses.routes.ts
│   ├── controllers/
│   │   └── expenses.controller.ts
│   ├── schemas/
│   │   └── expense.schema.ts
│   ├── services/
│   │   └── expense.service.ts
│   ├── middleware/
│   │   └── error-handler.ts
│   └── utils/
│       └── ...
├── .env.example
├── package.json
└── tsconfig.json
```

Keep it simple.

Do not create unnecessary abstraction layers.

---

# 9. Prisma Client

Create:

```text
backend/src/db.ts
```

Use:

- `pg`
- `@prisma/adapter-pg`
- Prisma 7

Create a single Prisma client instance.

Avoid creating a new DB connection per request.

Verify:

```text
API → Prisma → PostgreSQL
```

works.

### Commit

```text
chore: configure prisma and postgresql
```

---

# 10. Zod Validation

Create schemas for:

## Create expense

Required:

```text
amount
category
```

Optional:

```text
merchant
note
paymentMethod
expenseDate
```

Validation:

### Amount

- Must be numeric
- Must be greater than 0
- Maximum reasonable precision
- Reject NaN
- Reject negative values

### Category

Must be one of:

```text
Food
Travel
Shopping
Education
Health
Bills
Entertainment
Other
```

### Date

Must be a valid date.

### Strings

Apply sensible maximum lengths.

Example:

```text
merchant <= 100 chars
note <= 500 chars
paymentMethod <= 50 chars
```

Do not over-engineer validation.

---

# 11. Expense API

## POST `/api/expenses`

Create expense.

Example:

```json
{
  "amount": 250,
  "category": "Food",
  "merchant": "Dominos",
  "note": "Dinner",
  "paymentMethod": "UPI",
  "expenseDate": "2026-12-27"
}
```

Response:

```json
{
  "id": "...",
  "amount": "250.00",
  "category": "Food",
  "merchant": "Dominos",
  "note": "Dinner",
  "paymentMethod": "UPI",
  "expenseDate": "2026-12-27"
}
```

### Commit

```text
feat: add expense creation api
```

---

# 12. GET `/api/expenses`

List expenses.

Support:

```text
?page=1
&limit=50
&category=Food
&date=2026-12-27
&month=12
&year=2026
```

At minimum support:

- month
- year
- category
- date range

Sort:

```text
expenseDate DESC
createdAt DESC
```

Use pagination.

Do not load thousands of records unnecessarily.

### Commit

```text
feat: add expense listing api
```

---

# 13. GET `/api/expenses/:id`

Return one expense.

If not found:

```text
404
```

with a clean error response.

### Commit

```text
feat: add expense detail api
```

---

# 14. PATCH `/api/expenses/:id`

Allow updating:

- amount
- category
- merchant
- note
- paymentMethod
- expenseDate

Validate only supplied fields.

### Commit

```text
feat: add expense update api
```

---

# 15. DELETE `/api/expenses/:id`

Delete an expense.

Return appropriate success response.

If missing:

```text
404
```

### Commit

```text
feat: add expense deletion api
```

---

# 16. API Error Handling

Standardize errors.

Example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid expense data"
  }
}
```

Possible codes:

```text
VALIDATION_ERROR
NOT_FOUND
DATABASE_ERROR
INTERNAL_ERROR
```

Do not leak:

- database credentials
- SQL details
- stack traces
- environment variables

in production responses.

---

# 17. Dashboard Summary API

Add a summary endpoint after basic CRUD works.

Suggested:

```text
GET /api/expenses/summary?month=12&year=2026
```

Return:

```json
{
  "total": "12450.00",
  "count": 42,
  "categoryBreakdown": [
    {
      "category": "Food",
      "amount": "4200.00"
    }
  ],
  "previousMonthTotal": "9820.00"
}
```

This avoids forcing the mobile app to calculate everything.

### Commit

```text
feat: add expense summary api
```

---

# 18. Backend Testing

Test:

### Create

- valid expense
- invalid amount
- negative amount
- invalid category
- invalid date
- missing required fields

### Read

- list expenses
- filters
- pagination
- individual expense
- missing expense

### Update

- valid update
- partial update
- invalid update
- missing expense

### Delete

- successful delete
- missing expense

### Summary

- monthly total
- category breakdown
- empty month

Target:

```text
All critical API tests pass.
```

### Commit

```text
test: add expense api tests
```

---

# 19. Phase 3 — Mobile App Initialization

Initialize Expo Development Build inside:

```text
mobile/
```

Use:

- React Native
- TypeScript
- Expo
- Expo Router if it improves navigation
- native iOS build

Do not use Expo Go as the final architecture.

Test:

```bash
npx expo run:ios
```

Confirm:

```text
Pockit opens in iOS Simulator.
```

### Commit

```text
chore: initialize expo mobile app
```

---

# 20. Mobile Architecture

Suggested:

```text
mobile/
├── app/
│   ├── index.tsx
│   ├── add-expense.tsx
│   ├── history.tsx
│   ├── expense/
│   │   └── [id].tsx
│   └── monthly.tsx
├── components/
│   ├── ExpenseCard.tsx
│   ├── CategorySelector.tsx
│   ├── AmountInput.tsx
│   ├── SummaryCard.tsx
│   └── ...
├── lib/
│   ├── api.ts
│   └── types.ts
├── hooks/
│   └── ...
└── assets/
```

Keep the UI architecture simple.

---

# 21. Navigation

Core screens:

```text
Dashboard
   │
   ├── Add Expense
   │
   ├── History
   │      └── Expense Details
   │             └── Edit
   │
   └── Monthly History
```

### Commit

```text
feat: build app navigation
```

---

# 22. Mobile API Client

Create:

```text
mobile/lib/api.ts
```

Centralize API calls.

Functions:

```text
createExpense()
getExpenses()
getExpense()
updateExpense()
deleteExpense()
getSummary()
```

Do not scatter raw `fetch()` calls throughout screens.

Use a configurable API base URL.

Development:

```text
localhost / Mac IP
```

Production:

```text
HTTPS hosted backend
```

Never hardcode secrets.

---

# 23. Add Expense Screen

This is the most important normal-app screen.

UI:

```text
Add Expense

₹ [ 250 ]

Category
[ Food ]

Merchant
[ Dominos ]

Payment Method
[ UPI ]

Note
[ Dinner ]

Date
[ Today ]

        Save Expense
```

Prioritize:

- Large amount input
- Fast category selection
- Minimal taps
- Clear Save button
- Good keyboard behavior

### Commit

```text
feat: build add expense screen
```

---

# 24. Dashboard

Display:

```text
Good evening

Today
₹450

This Month
₹12,450

Category Breakdown
🍔 Food       ₹4,200
🚕 Travel     ₹2,100
🛍 Shopping   ₹1,800

Recent Expenses
...
```

Keep the design clean and iPhone-first.

### Commit

```text
feat: build dashboard screen
```

---

# 25. Expense History

Features:

- Group by date
- Expense cards
- Amount
- Category
- Merchant
- Search/filter
- Month/year filtering

Example:

```text
TODAY

Food
Dominos
₹250

Travel
Uber
₹180


YESTERDAY

Shopping
Amazon
₹799
```

### Commit

```text
feat: build expense history
```

---

# 26. Expense Details + Edit

Tap an expense:

```text
Food
₹250

Dominos
UPI
Dinner
27 Dec 2026

Edit
Delete
```

Edit should reuse the Add Expense form where practical.

### Commit

```text
feat: build expense details screen
feat: build expense edit flow
```

---

# 27. Monthly History

Screen:

```text
December 2026
₹12,450

November 2026
₹9,820

October 2026
₹11,230
```

Allow:

- Month selection
- Year selection
- Monthly total
- Category breakdown
- Expense list

### Commit

```text
feat: build monthly expense history
```

---

# 28. Dashboard Analytics

Use the summary endpoint.

Show:

- Current month
- Previous month
- Category breakdown
- Spending trend
- Expense count

Avoid complex charts initially.

A clean category breakdown is enough.

### Commit

```text
feat: build dashboard analytics
```

---

# 29. Phase 4 — Apple Shortcuts / App Intents

This is the technically sensitive part.

## Goal

Support:

```text
Hey Siri, add ₹250 to food
```

or:

```text
Shortcut → Add Expense
```

The App Intent must be registered natively.

Use:

```text
AppIntent
AppEnum
AppShortcutsProvider
```

through:

```text
expo-app-intents
```

---

# 30. Important Apple Architecture

Do not make Siri dependent on the React Native UI being open.

Preferred:

```text
Siri
 ↓
Swift AppIntent
 ↓
URLSession
 ↓
POST /api/expenses
 ↓
Express
 ↓
Prisma
 ↓
PostgreSQL
```

This allows quick capture even when the app is not actively open.

---

# 31. App Intent Design

Create an intent conceptually similar to:

```text
AddExpenseIntent
```

Parameters:

```text
amount
category
merchant?
note?
```

Category should use:

```text
AppEnum
```

with values:

```text
Food
Travel
Shopping
Education
Health
Bills
Entertainment
Other
```

The intent should validate input before making the request.

---

# 32. Shortcut UX

The user should be able to create a Shortcut such as:

```text
Add Expense
```

with parameters.

Example:

```text
Add Expense
Amount: 250
Category: Food
```

The intent sends the same backend request as the React Native app.

### Commit

```text
feat: add apple app intents
```

and then:

```text
feat: add shortcut expense capture
```

---

# 33. Siri

Verify:

```text
Hey Siri, add 250 rupees to food.
```

Expected:

```text
Expense successfully created.
```

Test with:

- App open
- App backgrounded
- App terminated

Do not assume all Siri behavior works identically across iOS versions; verify on the actual target iPhone.

### Commit

```text
test: verify siri shortcut integration
```

---

# 34. Back Tap

Important:

Pockit cannot programmatically enable Back Tap.

User setup:

```text
Settings
→ Accessibility
→ Touch
→ Back Tap
→ Double Tap / Triple Tap
→ Shortcut
→ Pockit Add Expense
```

The Shortcut invokes the same App Intent.

Architecture:

```text
Back Tap
 ↓
Shortcut
 ↓
Pockit App Intent
 ↓
POST /api/expenses
```

No special expense database logic should exist for Back Tap.

### Commit

```text
feat: support back tap expense capture
```

---

# 35. Quick Capture UX

The ideal flow:

```text
Back Tap
   ↓
Pockit Add Expense Shortcut
   ↓
Amount
   ↓
Category
   ↓
Save
```

Target:

```text
< 5 seconds
```

for a simple expense.

Do not make the user navigate through the entire app.

---

# 36. Quick Capture Error Handling

Handle:

### Invalid amount

```text
Amount must be greater than zero.
```

### Invalid category

```text
Please choose a valid category.
```

### Network unavailable

Show:

```text
Couldn't save expense.
Please try again.
```

Do not silently lose the expense.

### Commit

```text
fix: handle quick capture validation errors
fix: handle network failures
```

---

# 37. Offline Strategy

V1 does NOT need a complex offline sync system.

Initial behavior:

```text
No internet
→ show failure
→ let user retry
```

Do not introduce:

- SQLite sync engine
- conflict resolution
- background sync
- CRDTs

unless real usage proves they are necessary.

---

# 38. Security

Even though this is a personal app:

## Backend

Use:

- HTTPS in production
- Zod validation
- environment variables
- safe error responses
- parameterized ORM queries

Never expose:

```text
DATABASE_URL
```

to mobile.

## Mobile

The mobile app should only know:

```text
API_BASE_URL
```

Never:

```text
DATABASE_URL
DATABASE_PASSWORD
```

## Repository

Never commit:

```text
.env
private keys
certificates
Apple signing secrets
API secrets
database credentials
```

---

# 39. Production Deployment

Backend can be deployed to a simple Node-compatible platform.

Requirements:

```text
HTTPS
Node.js
environment variables
PostgreSQL connection
```

Do not add Docker unless deployment actually requires it.

Production flow:

```text
Pockit iPhone
      ↓
HTTPS
      ↓
Hosted Express API
      ↓
Neon PostgreSQL
```

---

# 40. Production Database

Use Neon PostgreSQL.

Production environment:

```env
DATABASE_URL=...
PORT=...
NODE_ENV=production
```

Never commit production `.env`.

Run Prisma migration during deployment.

---

# 41. Environment Management

Have:

```text
backend/.env
backend/.env.example
```

Example:

```env
PORT=3000
DATABASE_URL=postgresql://...
```

Mobile should use environment-specific API configuration.

Do not hardcode production credentials.

---

# 42. Documentation

README must explain:

## Project

What Pockit is.

## Architecture

```text
React Native
↓
Express
↓
Prisma
↓
PostgreSQL
```

## Development

How to start backend.

How to start mobile.

How to configure database.

## Apple setup

How to configure:

```text
Siri
Shortcuts
Back Tap
```

## Testing

How to run tests.

## Deployment

How backend is deployed.

### Final commits

```text
docs: add pockit setup and usage guide
docs: add apple shortcut setup guide
```

---

# 43. Testing Strategy

## Backend

Test:

- Validation
- CRUD
- Filters
- Summary
- Error handling
- Database interaction

## Mobile

Test:

- Add expense
- History
- Details
- Edit
- Delete
- Dashboard
- Monthly history

## Apple

Physical device testing:

- Shortcut
- Siri
- Back Tap
- App closed
- Network failure

---

# 44. Final Acceptance Checklist

Before calling V1 complete:

## Backend

- [ ] PostgreSQL connected
- [ ] Prisma migrations work
- [ ] Prisma client works
- [ ] POST works
- [ ] GET list works
- [ ] GET detail works
- [ ] PATCH works
- [ ] DELETE works
- [ ] Summary works
- [ ] Filters work
- [ ] Validation works
- [ ] Errors are standardized
- [ ] Tests pass

## Mobile

- [ ] App builds
- [ ] Dashboard works
- [ ] Add Expense works
- [ ] History works
- [ ] Details works
- [ ] Edit works
- [ ] Delete works
- [ ] Monthly history works
- [ ] API integration works
- [ ] Loading states work
- [ ] Error states work

## Apple

- [ ] App Intent registered
- [ ] Shortcut visible
- [ ] Siri works
- [ ] Back Tap works
- [ ] App closed test works
- [ ] Network failure handled

## Security

- [ ] `.env` ignored
- [ ] No secrets in Git
- [ ] No DB credentials in mobile
- [ ] HTTPS production API
- [ ] Input validation

## Git

- [ ] Meaningful commits
- [ ] No giant implementation commit
- [ ] No secrets committed
- [ ] Git history reviewed
- [ ] All commits pushed
- [ ] `main` is clean

---

# 45. Suggested Final Git History

The ideal GitHub history should look approximately like:

```text
docs: add apple shortcut setup guide
docs: add pockit setup and usage guide
chore: prepare pockit release build
fix: handle network failures
fix: handle quick capture validation errors
test: verify siri shortcut integration
feat: support back tap expense capture
feat: add shortcut expense capture
feat: add apple app intents
test: add mobile expense flow tests
feat: build dashboard analytics
feat: build monthly expense history
feat: build expense edit flow
feat: build expense details screen
feat: build expense history
feat: build add expense screen
feat: build dashboard screen
feat: build app navigation
chore: initialize expo mobile app
test: add expense api tests
feat: add expense summary api
feat: add expense deletion api
feat: add expense update api
feat: add expense detail api
feat: add expense listing api
feat: add expense creation api
chore: configure prisma and postgresql
chore: initialize express backend
chore: initialize pockit monorepo
```

---

# 46. Antigravity Execution Rules

This file is the **master implementation plan**.

Antigravity should execute the project in phases, not attempt everything at once.

For every phase:

1. Read this plan.
2. Inspect current repository state.
3. Determine which planned steps are already complete.
4. Implement only the current phase.
5. Do not redo completed work.
6. Do not jump ahead unless explicitly instructed.
7. Run relevant tests/checks.
8. Review `git diff`.
9. Check for secrets.
10. Make the specified commit(s).
11. Push to GitHub.
12. Verify the working tree.
13. Report:
   - What changed
   - Tests run
   - Commit hash
   - Push status
   - Remaining work
   - Any blocker requiring Aditya

---

# 47. Antigravity Prompt Pattern

Every implementation request should follow this structure:

```text
You are working on Pockit.

Read:
Pockit-Implementation-Plan.md

Current phase:
[PHASE]

Goal:
[GOAL]

Implement:
- ...
- ...
- ...

Do NOT:
- ...
- ...
- ...

Verification:
- ...
- ...
- ...

Git:
1. Review git status.
2. Review git diff.
3. Run all relevant tests.
4. Do not commit secrets.
5. Create these commit(s):
   - ...
6. Push to origin/main.
7. Verify clean working tree.

At the end report:
- Changes
- Tests
- Commit(s)
- Push status
- Blockers
- Next phase
```

---

# 48. Phase Order — Do Not Change Without Reason

```text
PHASE 0
Repository + architecture
        ↓
PHASE 1
Database + Prisma
        ↓
PHASE 2
Backend CRUD
        ↓
PHASE 3
Backend tests + summary
        ↓
PHASE 4
Expo mobile initialization
        ↓
PHASE 5
Mobile navigation + API
        ↓
PHASE 6
Add Expense
        ↓
PHASE 7
Dashboard
        ↓
PHASE 8
History + Details + Edit
        ↓
PHASE 9
Monthly Analytics
        ↓
PHASE 10
App Intents
        ↓
PHASE 11
Shortcuts
        ↓
PHASE 12
Siri
        ↓
PHASE 13
Back Tap
        ↓
PHASE 14
End-to-end testing
        ↓
PHASE 15
Production deployment
        ↓
PHASE 16
Documentation + release
```

---

# 49. Future V2 Ideas

Only after V1 is stable.

Possible additions:

### Natural language

```text
"I spent 320 on Uber"
```

Parse into:

```text
amount = 320
category = Travel
merchant = Uber
```

### Voice

```text
"Add 500 food"
```

### AI categorization

Automatically determine:

```text
Uber → Travel
McDonald's → Food
Amazon → Shopping
```

### Widgets

Home Screen widget:

```text
Today's spending
₹450
```

### Export

```text
CSV
JSON
```

### Recurring expenses

```text
Rent
Subscriptions
Monthly bills
```

### Budgets

```text
Food budget: ₹5000
Spent: ₹4200
Remaining: ₹800
```

These are **not part of V1**.

---

# 50. Final Product Definition

Pockit V1 is complete when:

```text
I can open Pockit
        ↓
see how much I spent
        ↓
add/edit/delete expenses
        ↓
browse months and years
        ↓
see category spending
        ↓
and quickly add an expense using:

Siri
  OR
Apple Shortcut
  OR
Back Tap
  OR
Normal App
```

All four paths ultimately use:

```text
ONE expense model
ONE backend
ONE PostgreSQL database
ONE source of truth
```

The product should feel:

```text
Fast
Simple
Personal
Reliable
Free
iPhone-first
```

**Do not over-engineer Pockit.**

The goal is not to build a fintech platform.

The goal is to build the expense tracker that Aditya can actually use every day.
