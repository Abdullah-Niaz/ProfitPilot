# ProfitPilot — Financial CRM for Agencies

**See what clients owe, what you’ve collected, and which projects earn their keep.**

ProfitPilot connects client work to its financial results. Agency teams can track projects, issue invoices, record payments and expenses, and compare margins across clients in one workspace.

![ProfitPilot desktop dashboard and mobile invoice overview in angled device frames](docs/images/showcase.jpg)

*Presentation mockup using the live demo. Open the original [desktop dashboard](docs/images/dashboard.jpg) or [mobile invoice screen](docs/images/mobile-invoices.jpg).*

[Product tour](#product-tour) · [Mobile views](#mobile-views) · [Run locally](#run-locally) · [Development](#development) · [Operations](docs/OPERATIONS.md)

## Product tour

### Follow the money

In the sample workspace, the agency invoiced **$54,900** and collected **$25,950**. That leaves **$28,950 outstanding**. Open Invoices to find partial payments and overdue balances, then check Revenue for recorded receipts.

| Invoices and balances | Revenue and receipts |
| --- | --- |
| [![Invoice totals, due dates and payment statuses](docs/images/invoices.jpg)](docs/images/invoices.jpg) | [![Revenue entries by client and payment type](docs/images/revenue.jpg)](docs/images/revenue.jpg) |

### Compare client work

Search clients by name or email, filter by status, and review project budgets and deadlines. Assign costs to clients and projects so that each account’s margin reflects the expenses recorded against it.

| Client portfolio | Project budgets and deadlines |
| --- | --- |
| [![Client directory with industry and contact details](docs/images/clients.jpg)](docs/images/clients.jpg) | [![Projects with budgets, deadlines and status](docs/images/projects.jpg)](docs/images/projects.jpg) |

### Understand profitability

The demo dashboard shows **$13,710 in net profit** after subtracting **$12,240 in expenses** from collected revenue. The reports page pairs monthly trends with a client profitability ranking. Switch between [cash basis](docs/images/analytics.jpg) and [accrual basis](docs/images/accrual.jpg) to explore how timing affects the trend.

| Reports and analytics | Expense ledger |
| --- | --- |
| [![Cash flow trend, expense allocation and client rankings](docs/images/analytics.jpg)](docs/images/analytics.jpg) | [![Recorded expenses by category and client](docs/images/expenses.jpg)](docs/images/expenses.jpg) |

### Work together

- Invite teammates and control access through workspace roles.
- Record partial payments and track the remaining balance on each invoice.
- Reverse incorrect financial entries while retaining their history. Profitability calculations exclude reversed entries.

## Mobile views

![Three angled phones showing ProfitPilot reports, dashboard and invoicing](docs/images/mobile-showcase.jpg)

*Device mockup built from browser captures. Open the original 412 × 892 screenshots below.*

[Dashboard](docs/images/mobile-dashboard.jpg) · [Clients](docs/images/mobile-clients.jpg) · [Invoices](docs/images/mobile-invoices.jpg) · [Analytics](docs/images/mobile-analytics.jpg)

The desktop layout keeps navigation in a dark sidebar and places related totals side by side. On narrow screens, the menu collapses and the totals stack vertically. All screenshots use fictional demo records.

## Built with

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, Tailwind CSS, Lucide, Recharts |
| Routing and state | React Router, Redux Toolkit, TanStack Query, Axios |
| API | Node.js, Express, Zod |
| Data | MongoDB, Mongoose, replica set transactions |
| Testing | Node.js test runner and isolated MongoDB instances |

## Run locally

Install Git, Node.js with npm, and MongoDB Community Server. CI uses Node.js 20. The demo starts its own single-node replica set on port 27018. Make sure `mongod` is on your PATH or set `MONGOD_BINARY` to its full path.

### 1. Install dependencies

```sh
git clone https://github.com/Abdullah-Niaz/Financial-CRM-for-Agencies.git
cd Financial-CRM-for-Agencies
npm --prefix client ci
cd server
npm ci
```

### 2. Configure a fresh checkout

From `server/`, create a local configuration with two random signing secrets. This command refuses to overwrite an existing `.env`.

```sh
node -e "const fs=require('node:fs'),key=()=>require('node:crypto').randomBytes(48).toString('hex');fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('JWT_ACCESS_SECRET=', 'JWT_ACCESS_SECRET='+key()).replace('JWT_REFRESH_SECRET=', 'JWT_REFRESH_SECRET='+key()),{flag:'wx'})"
```

### 3. Start the demo

```sh
npm run demo:setup
npm run seed:demo
npm run dev
```

The seed creates six clients, six projects, 18 invoices, 12 payments and 18 expenses. Find your generated credentials in `server/.demo-login.txt`. Keep this file and `.env` private.

### 4. Open the client

In a second terminal at the repository root, run the following command.

```sh
npm --prefix client run dev
```

Open [ProfitPilot](http://localhost:5173) and sign in. Check [API health](http://localhost:5000/api/health) if the dashboard cannot load. On subsequent starts, run both development servers again. The API automatically restarts the existing local demo database with the default demo configuration.

## Development

Run these checks from the repository root. Backend tests start temporary MongoDB replica sets and require a local `mongod` executable.

```sh
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```

| Directory | Contents |
| --- | --- |
| [client/src](client/src) | Pages, shared components, state and API calls |
| [server/src](server/src) | Routes, middleware, controllers, services and models |
| [server/tests](server/tests) | Integration tests and replica set setup |
| [docs/images](docs/images) | Full-size desktop and mobile captures and mockups |

## Deployment notes

Keep the local demo private. Financial writes require a replica set or sharded cluster. Production startup also requires an HTTPS client URL and email configuration. Run the mail worker separately for invitations and password recovery.

- [Authentication and workspace isolation](docs/PHASE1.md)
- [Financial transactions, retries and database requirements](docs/PHASE2-HARDENING.md)
- [Application workflows and navigation](docs/PHASE3.md)
- [Email delivery, backups, restore procedures and release checks](docs/OPERATIONS.md)

## Author

[Abdullah Niaz](https://github.com/Abdullah-Niaz) · Software Engineer
