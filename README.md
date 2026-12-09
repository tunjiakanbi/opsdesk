# OpsDesk

Internal operations and customer support dashboard for managing orders, customers, refunds, support notes and an audit log, with one business rule at its centre: **Agents can refund up to $200.00; anything larger needs a Supervisor.**

**[Live demo →](https://opsdesk-roan.vercel.app)**

![Orders list with filters, status chips and refund summaries](docs/screens/orders.png)

| | |
|---|---|
| **Live app** | [opsdesk-roan.vercel.app](https://opsdesk-roan.vercel.app) (demo data, no sign-in) |
| **Figma prototype** | _Share link to be added_ · built by the plugin in [`figma-plugin/`](figma-plugin/) |
| **Prototype walkthrough** | [`docs/prototype-walkthrough.md`](docs/prototype-walkthrough.md): four 2-minute flows for reviewers |
| **Design and build specs** | [Figma prototype plan](docs/OpsDesk_Manual_Figma_Prototype_Plan.pdf) · [Build guide](docs/OpsDesk_Manual_Build_Guide.pdf) · [Flows and sample data](docs/prototype-flows.md) |

**Stack:** Next.js 16 (App Router, TypeScript) · Material UI 9 + MUI X DataGrid and Date Pickers · TanStack Query · React Hook Form + Zod · PostgreSQL (Supabase) + Prisma 7 · Vercel

## Try it in two minutes

There is no login. Use **Viewing as: Agent / Supervisor** in the top bar to switch between the two demo users: Maya Patel (Agent) and Daniel Brooks (Supervisor).

1. As **Agent**, open order **ORD-10427** → **Issue Refund** → **Skip** → refund **$50.00**. The review step shows **Resulting status: Approved**, and it's issued immediately.
2. Issue another for **$245.00**. A warning appears, the button becomes **Submit for Supervisor Approval**, and the refund is saved as **Pending Approval**. The **Refunds Queue** badge in the sidebar goes up by one.
3. Switch to **Supervisor** → **Refunds Queue** → **Approve** it.
4. **Reports & Audit Log** shows the request and the approval.

The live demo shares one database, so other visitors' refunds may appear too.

## Screens

| | |
|---|---|
| ![Order drawer](docs/screens/order-drawer.png) **Order drawer:** customer, line items, refunds, notes and a sticky Issue Refund bar | ![Refund review](docs/screens/refund-review.png) **Refund wizard:** the over-limit warning and the resulting status before submitting |
| ![Refunds queue](docs/screens/refunds-queue.png) **Refunds Queue:** pending and all refunds, Approve, or Reject with an optional reason | ![Customer profile](docs/screens/customer-profile.png) **Customer profile:** a linkable page with stats, order history and notes |
| ![Reports](docs/screens/reports.png) **Reports & Audit Log:** KPIs and a paginated, read-only audit trail | ![Dark mode](docs/screens/orders-dark.png) **Dark mode:** every tone has a dark-theme counterpart |

<img src="docs/screens/mobile.png" alt="Orders on a phone" width="260" align="right">

**Responsive:** below 900px the sidebar becomes a slide-out menu and the search moves to its own row.

**Accessibility (WCAG 2.2 AA):** visible focus rings, keyboard-reachable order links in every grid, labelled icon buttons, status shown as text as well as colour, and status colour pairs chosen for contrast.

<br clear="right">

## The $200.00 rule, enforced twice

| Agent enters | What happens |
|---|---|
| ≤ $200.00 | Approved immediately (**Approve & Issue Refund**) and logged as `REFUND_ISSUED` |
| > $200.00 | Warning, **Submit for Supervisor Approval**, saved as `PENDING_APPROVAL`, logged as `REFUND_REQUESTED` |

1. **In the browser:** the Refund Wizard shows the warning, changes the button and previews the resulting status.
2. **On the server:** `POST /api/refunds` looks up the acting user and forces any Agent refund over 20000 cents to `PENDING_APPROVAL`, whatever the request says. See [`src/lib/refunds.ts`](src/lib/refunds.ts).

The server-side rules also guard against races:
- Refunds are created in a **serializable transaction**, so two refunds at once can't exceed the order total.
- Approve and Reject only update a refund that is **still pending**. A second Supervisor clicking at the same moment gets a 409 rather than a double approval.
- The audit record is written in the same transaction as the change it describes.

## Run it locally

Requires Node.js 20.9+ and a PostgreSQL database (the Supabase free tier works, or a local Postgres).

```bash
cp .env.example .env          # paste your connection strings
npm install                   # also generates the Prisma client
npm run db:migrate            # creates the tables
npm run db:seed               # 2 users, 15 customers, 60 orders, 10 refunds
npm run dev                   # http://localhost:3000
```

With Supabase, `DATABASE_URL` is the **transaction pooler** string (port 6543, add `?pgbouncer=true`) used by the app. `DIRECT_URL` is the **session pooler** string (port 5432) used by migrations and the seed. With a local Postgres, both can be the same URL.

Checks: `npm run lint` and `npm run typecheck`.

## Project structure

```
prisma/            schema.prisma (7 models), seed.ts, migrations/
prisma.config.ts   Prisma 7 config (DIRECT_URL for the CLI, seed command)
src/app/           pages: / (Orders), /customers, /customers/[id], /refunds, /reports; api/ route handlers
src/components/    AppShell, Providers, OrdersDataGrid, OrderDetailDrawer, RefundWizard, NoteFeed, StatusChip
src/lib/           prisma.ts (singleton + pg adapter), refunds.ts (business rules), api.ts (client types), hooks.ts
src/theme/         theme.ts: getTheme('light' | 'dark') from the Figma tokens
docs/              specs, prototype walkthrough, flows, screenshots
figma-plugin/      Figma plugin that generates the prototype file
```

## API

| Method | Route | Notes |
|---|---|---|
| GET | `/api/orders` | `status`, `q`, `from`, `to`, `page`, `pageSize`, `sort`, `order` (server-side paging and sorting) |
| GET | `/api/orders/[id]` | Order detail for the drawer |
| GET | `/api/customers`, `/api/customers/[id]` | Directory and customer profile |
| POST | `/api/customers/[id]/notes` | Append a support note |
| GET / POST | `/api/refunds` | `?status=PENDING_APPROVAL`; create a refund |
| PATCH | `/api/refunds/[id]/approve`, `/reject` | Supervisor only |
| GET | `/api/reports/summary`, `/api/reports/audit-log` | KPIs and the paginated audit log |

The acting role is sent in an `x-opsdesk-role` header. The server maps it to a seeded user and checks permissions from that user's database record. This is a demo stand-in for real authentication, not a security boundary.

## Deploying to Vercel

1. Import the GitHub repo in Vercel.
2. Add `DATABASE_URL` (the Supabase transaction-pooler string) as an environment variable.
3. `postinstall` generates the Prisma client during the build.
4. Run migrations from your machine with `npm run db:deploy` before deploying schema changes.

Pushes to `main` redeploy automatically.
