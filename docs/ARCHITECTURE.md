# WattNow Architecture

## System Overview

```mermaid
flowchart TB
  subgraph Client["Client Layer"]
    Browser["User browser"]
    Base44["Base44 React/Vite app"]
    Entities["Base44 entities: UserProfile, BillProfile, SavingsAction"]
  end

  subgraph Railway["Railway Production"]
    API["Node.js 20 Express API"]
    Parser["Bill ingestion and PDF/text parser"]
    Price["Price and renewable signal module"]
    Planner["Plan and savings engines"]
    PG[("Railway Postgres")]
  end

  Browser --> Base44
  Base44 --> Entities
  Base44 -->|HTTPS JSON and multipart upload| API
  API --> Parser
  API --> Price
  API --> Planner
  Parser --> PG
  Planner --> PG
  API -->|JSON response| Base44
```

## Request Flow

```mermaid
sequenceDiagram
  participant U as User
  participant F as Base44 Frontend
  participant A as Railway API
  participant P as Postgres

  U->>F: Upload bill or run demo bill
  F->>A: POST /api/bills/upload or /api/bills/demo
  A->>A: Parse bill and generate coaching notifications
  A->>P: Insert bill_ingestions row
  P-->>A: Saved bill
  A-->>F: Bill facts and notifications
  F->>A: GET /api/plan/:email
  A->>P: Read latest bill and saved actions
  A-->>F: Prioritized plan moves
  U->>F: Bank an action
  F->>A: POST /api/savings/:email/actions
  A->>P: Upsert action status
```

## Data Model

```mermaid
erDiagram
  BILL_INGESTIONS {
    uuid id PK
    uuid customer_id
    text customer_email
    text provider
    text plan_name
    text postcode
    date bill_period_start
    date bill_period_end
    numeric usage_kwh
    numeric daily_average_kwh
    numeric total_cents
    jsonb extracted_data
    jsonb coaching_notifications
    timestamptz created_at
  }

  SAVINGS_ACTIONS {
    uuid id PK
    text customer_email
    text move_id
    text title
    text body
    text priority
    text type
    text status
    integer annual_delta_cents
    timestamptz created_at
    timestamptz updated_at
  }

  BILL_INGESTIONS ||--o{ SAVINGS_ACTIONS : "customer_email"
```

## Railway and Postgres Architecture

```mermaid
flowchart LR
  GitHub["GitHub monorepo"] --> RailwayBuild["Railway build from apps/backend"]
  RailwayBuild --> Service["Railway web service"]
  RailwayPG[("Railway Postgres plugin")] --> Env["DATABASE_URL"]
  Env --> Service
  Service --> Health["/health"]
  Service --> Migrate["AUTO_MIGRATE=true applies sql/schema.sql"]
  Service --> RailwayPG
  Base44["Base44 published frontend"] -->|CORS allowed HTTPS| Service
```

## Component Responsibilities

| Component | Responsibility |
| --- | --- |
| `apps/frontend` | Customer-facing Base44 app, routing, screens, API client, UI components, Base44 entity schemas. |
| `apps/backend/src/routes.js` | HTTP API for health, bills, notifications, price, plan, savings, sharing, and leaderboard. |
| `apps/backend/src/ingestion.js` | Converts demo input, uploaded files, and raw bill text into normalized bill facts. |
| `apps/backend/src/coaching.js` | Generates notification-style coaching from bill data. |
| `apps/backend/src/price.js` | Produces simulated current price, renewable signal, and forecast data for the demo. |
| `apps/backend/src/plan.js` | Turns bill facts into prioritized plan moves. |
| `apps/backend/src/db` | Postgres connection, migrations, and query helpers. |
| `apps/backend/sql/schema.sql` | Source of truth for Postgres schema. |

## Security and Privacy Notes

WattNow treats email as the hackathon customer key. Production hardening should replace this with a verified auth subject, tighten `CORS_ORIGIN`, store uploaded bill files only when needed, and add row-level access checks. The share endpoint already returns anonymized pattern summaries and does not expose emails or raw bill files.
