# Base44 Use Case

## Why Base44 Fits WattNow

WattNow is a hackathon product that needs a polished customer experience quickly, while the technical risk sits in bill ingestion, coaching logic, Postgres persistence, and deployment. Base44 is used as the product shell and frontend iteration layer, while Railway hosts the API and database.

## Base44 Responsibilities

| Responsibility | WattNow implementation |
| --- | --- |
| App shell | React/Vite app exported from Base44 in `apps/frontend`. |
| UI iteration | Pages and components can be updated quickly and pushed back through GitHub. |
| Auth-aware profile | `UserProfile` stores customer email, API base URL, and lite mode. |
| Entity modeling | `BillProfile` and `SavingsAction` mirror API data that matters to the user journey. |
| Backend bridge | `src/lib/wattnow-api.js` calls the Railway API over HTTPS. |
| Demo adaptability | API base URL can be changed per tester through browser storage or env configuration. |

## Base44 Entities

```mermaid
classDiagram
  class UserProfile {
    customer_email string
    api_base_url string
    lite_mode boolean
  }

  class BillProfile {
    bill_id string
    customer_email string
    provider string
    usage_kwh number
    daily_average_kwh number
    total_cents number
    bill_period_start date
    bill_period_end date
  }

  class SavingsAction {
    notification_id string
    title string
    body string
    priority string
    type string
    status string
    customer_email string
  }

  UserProfile --> BillProfile : owns
  UserProfile --> SavingsAction : saves
```

## End-to-End Base44 User Journey

```mermaid
journey
  title WattNow Base44 customer journey
  section First run
    Open Base44 app: 4: User
    Set customer email/profile: 4: User
    Confirm Railway API health: 3: App
  section Bill understanding
    Upload bill or run demo ingestion: 5: User
    View usage and bill facts: 5: User
    Receive coaching notifications: 5: App
  section Action
    Check Now price signal: 4: User
    Review Plan moves: 5: User
    Bank a savings action: 5: User
  section Community
    Share anonymized savings pattern: 4: User
    Compare suburb leaderboard: 4: User
```

## Data Boundary

Base44 handles the frontend experience and lightweight app entities. Railway handles durable source-of-truth data:

| Data | Source of truth | Reason |
| --- | --- | --- |
| Customer email/profile preferences | Base44 `UserProfile` plus API request key | Fast frontend personalization. |
| Raw bill extraction and coaching payloads | Railway Postgres `bill_ingestions` | Durable audit trail and backend logic. |
| Banked/dismissed action state | Railway Postgres `savings_actions` | Shared across devices and reloads. |
| Anonymous community contribution | API response summary | Avoids exposing personal bill data. |

## GitHub Integration Use Case

The monorepo keeps Base44 and backend work in one submission:

1. Push this repository to GitHub.
2. Connect Base44 to the repository so frontend changes stay visible in the Base44 Builder.
3. Configure Railway to deploy only `apps/backend`.
4. Set the Base44 app API URL to the Railway deployment.
5. Use pull requests to review frontend, backend, and documentation changes together.

This gives judges a single repository with a working product UI, deployable API, database schema, architecture documentation, and the Base44 entity model.
