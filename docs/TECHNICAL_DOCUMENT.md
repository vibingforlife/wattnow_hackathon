# WattNow Technical Document

## Executive Summary

WattNow is a real-time electricity coach for households. The app ingests an energy bill, builds a baseline from actual customer usage, combines that baseline with price and renewable signals, and recommends actions the customer can bank for annual savings.

The hackathon implementation is split into a Base44 React frontend and a Railway-hosted Node/Postgres backend. The backend owns bill ingestion, generated coaching, action persistence, and leaderboard data. The frontend owns the user journey and can be iterated through Base44.

## Problem

Energy bills are difficult to act on. Customers can see usage and cost after the fact, but they rarely get timely, contextual guidance on what to do today, which plan move matters, or how their household can contribute to community-level savings.

## Solution

WattNow turns a static bill into a living household energy plan:

1. Ingest a bill PDF or pasted bill text.
2. Extract provider, plan, usage, daily average, cost, postcode, and bill period.
3. Generate coaching notifications from the customer baseline.
4. Show current price and renewable status.
5. Recommend practical plan moves.
6. Let users bank or dismiss actions.
7. Share only anonymized savings patterns to a suburb leaderboard.

## Monorepo Structure

```text
apps/backend
  src/
    routes.js
    ingestion.js
    coaching.js
    price.js
    plan.js
    actions.js
    db/
  sql/schema.sql
  test/
  Dockerfile
  railway.json

apps/frontend
  base44/
  src/
    pages/
    components/
    lib/

docs/
  ARCHITECTURE.md
  BASE44_USE_CASE.md
  FEATURES.md
  TECHNICAL_DOCUMENT.md
```

## Architecture

```mermaid
flowchart LR
  Customer["Customer"] --> Frontend["Base44 React/Vite frontend"]
  Frontend --> API["Railway Node/Express API"]
  API --> Parser["Bill ingestion"]
  API --> Coach["Coaching and plan engines"]
  API --> Price["Price signal module"]
  API --> Savings["Savings action service"]
  Parser --> DB[("Railway Postgres")]
  Savings --> DB
  Coach --> DB
  DB --> API
  API --> Frontend
```

## Backend Design

The backend is an Express application with a Postgres database. It exposes JSON endpoints plus a multipart bill upload endpoint. `AUTO_MIGRATE=true` lets Railway run the schema on startup, which keeps the hackathon deployment simple.

Core backend modules:

| Module | Purpose |
| --- | --- |
| `server.js` | Starts Express and optional migration. |
| `routes.js` | API routing and request orchestration. |
| `ingestion.js` | Demo bill generation, PDF parsing, raw text extraction, bill normalization. |
| `coaching.js` | Notification generation from bill facts. |
| `price.js` | Current and forecast electricity price demo signal. |
| `plan.js` | Personalized plan moves based on the latest bill. |
| `actions.js` | Price-aware suggested actions. |
| `db/*.js` | Postgres pool, migrations, bills, and savings persistence. |

## Database Design

Postgres tables:

| Table | Purpose |
| --- | --- |
| `bill_ingestions` | Stores normalized bill fields, extracted JSONB payload, raw text, and generated coaching notifications. |
| `savings_actions` | Stores action status by customer email and move ID. |

JSONB is used for extraction and coaching payloads because bill formats vary across retailers and the hackathon product benefits from flexible iteration.

## Railway Deployment

The production backend target is Railway:

1. Railway builds from `apps/backend`.
2. `apps/backend/Dockerfile` installs production dependencies and runs `npm start`.
3. Railway injects `PORT`.
4. Railway Postgres injects `DATABASE_URL`.
5. `AUTO_MIGRATE=true` applies `sql/schema.sql` on boot.
6. `/health` verifies both the Node process and Postgres connection.

```mermaid
flowchart TB
  Repo["GitHub repo"] --> Service["Railway backend service"]
  Repo --> Base44["Base44 frontend builder"]
  Service --> API["Express API container"]
  PG[("Railway Postgres")] --> API
  Base44 -->|Published app calls API| API
  API -->|/health| Monitor["Railway health check"]
```

## API Contract

| Method | Path | Response summary |
| --- | --- | --- |
| `GET` | `/health` | Service status and database connectivity. |
| `POST` | `/api/bills/demo` | Saved bill plus generated notifications. |
| `POST` | `/api/bills/upload` | Saved bill plus generated notifications. |
| `GET` | `/api/bills/latest` | Latest bill ingestion row. |
| `GET` | `/api/notifications/:customerEmail` | Customer coaching notifications. |
| `GET` | `/api/price/now` | Current price, renewable signal, forecast, suggested actions. |
| `GET` | `/api/plan/:customerEmail` | Prioritized plan moves with saved statuses. |
| `GET` | `/api/savings/:customerEmail` | Banked moves and total annual savings. |
| `POST` | `/api/savings/:customerEmail/actions` | Creates or updates a savings action. |
| `PATCH` | `/api/savings/:customerEmail/actions/:moveId` | Updates an action status. |
| `POST` | `/api/savings/:customerEmail/share` | Anonymous contribution summary. |
| `GET` | `/api/leaderboard` | Suburb ranking and savings totals. |

## Frontend Design

The frontend is a Base44 app exported as React/Vite source. It uses:

| Area | Implementation |
| --- | --- |
| Routing | React Router. |
| Server state | TanStack React Query. |
| UI system | Tailwind, shadcn-style components, Radix primitives. |
| API client | `src/lib/wattnow-api.js`. |
| Base44 models | `base44/entities/*.jsonc`. |

The UI is structured around a household energy workflow: landing, authentication/profile, Now, Plan, Bill, Savings, and Settings.

## Privacy Model

The prototype avoids sharing raw bill files outside the backend flow. Community sharing returns anonymized patterns:

| Sensitive value | Handling |
| --- | --- |
| Email | Used as hackathon customer key, not included in shared contribution summary. |
| Raw bill text | Stored for backend demo traceability, not returned by sharing endpoint. |
| Savings actions | Shared as anonymized pattern categories and totals. |

Production hardening should add first-party auth, per-user authorization checks, stricter CORS, upload retention rules, and secrets management.

## Future Work

| Area | Next step |
| --- | --- |
| Auth | Replace email key with verified Base44/auth subject. |
| Bill parsing | Add retailer-specific parsers and confidence scores. |
| Live energy data | Connect real tariff, demand, and renewable APIs. |
| Personalization | Add household appliances, occupancy, solar, battery, and EV settings. |
| Observability | Add structured logs, request IDs, and error monitoring. |
| Data governance | Add deletion, export, and consent workflows. |
