# OpsDesk

Internal operations and customer support dashboard for managing customers, orders, refunds, support notes and audit logs.

**Stack:** Next.js 16 (App Router, TypeScript) · Material UI 9 + MUI X DataGrid / Date Pickers · TanStack Query · React Hook Form + Zod · PostgreSQL (Supabase) + Prisma 7 · Vercel

## The core rule: $200.00 Agent refund limit

| Agent enters | What happens |
|---|---|
| ≤ $200.00 | Refund is approved immediately (**Approve & Issue Refund**) |
| > $200.00 | Warning alert, button becomes **Submit for Supervisor Approval**, refund is saved as `PENDING_APPROVAL` and appears in the Refunds Queue |

It is enforced twice: in the Refund Wizard (UI) and in `POST /api/refunds`, which forces any Agent refund over 20000 cents to `PENDING_APPROVAL` and writes the audit record in the same database transaction (`src/lib/refunds.ts`).

## Run it locally

Requires Node.js 20.9+ and a PostgreSQL database (Supabase free tier works).

```bash
cp .env.example .env          # then paste your Supabase connection strings
npm install                   # also generates the Prisma client
npm run db:migrate            # creates the tables
npm run db:seed               # 2 users, 15 customers, 60 orders, 10 refunds
npm run dev                   # http://localhost:3000
```

Use **Viewing as: Agent / Supervisor** in the top bar to switch between the two demo users (Maya Patel, Agent; Daniel Brooks, Supervisor). There is no login: this is a demo, and the role switcher is not real authentication.

### End-to-end check
1. As **Agent**, open any order → **Issue Refund** → refund **$50.00** → status **Approved** immediately.
2. Refund **$245.00** → warning alert, **Submit for Supervisor Approval** → status **Pending Approval**.
3. Switch to **Supervisor** → **Refunds Queue** → **Approve** the $245.00 refund.
4. **Reports & Audit Log** shows the request and the approval.

## Project structure

```
prisma/            schema.prisma (7 models), seed.ts, migrations/
prisma.config.ts   Prisma 7 config (DIRECT_URL for the CLI, seed command)
src/app/           pages: / (Orders), /customers, /refunds, /reports; api/ route handlers
src/components/    AppShell, Providers, OrdersDataGrid, OrderDetailDrawer, RefundWizard, CustomerDrawer, NoteFeed
src/lib/           prisma.ts (singleton + pg adapter), currency.ts, refunds.ts (business rules), api.ts (client types)
src/theme/         theme.ts: getTheme('light' | 'dark') from the Figma tokens
docs/              Figma prototype plan, build guide notes, flows
figma-plugin/      Plugin that generates the Figma prototype file
```

## API

| Method | Route | Notes |
|---|---|---|
| GET | `/api/orders` | `status`, `q`, `from`, `to`, `page`, `pageSize`, `sort`, `order` |
| GET | `/api/orders/[id]` | Order detail for the drawer |
| GET | `/api/customers`, `/api/customers/[id]` | Directory and Customer 360 |
| POST | `/api/customers/[id]/notes` | Append a support note |
| GET / POST | `/api/refunds` | `?status=PENDING_APPROVAL`; create a refund |
| PATCH | `/api/refunds/[id]/approve`, `/reject` | Supervisor only |
| GET | `/api/reports/summary`, `/api/reports/audit-log` | KPIs and audit log |

## Deploying to Vercel

Import the GitHub repo in Vercel and add `DATABASE_URL` (the Supabase transaction-pooler string) as an environment variable. `postinstall` generates the Prisma client during the build. Run migrations from your machine with `npm run db:deploy` before deploying schema changes.

## Figma prototype

The clickable prototype lives in the Figma file **OpsDesk — Prototype**; see [`docs/prototype-flows.md`](docs/prototype-flows.md) and [`figma-plugin/`](figma-plugin/).
