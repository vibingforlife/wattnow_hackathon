# WattNow

WattNow is a hackathon prototype for real-time household electricity coaching. It turns an uploaded energy bill into a household baseline, combines it with live price and renewable signals, then gives users plain-language actions they can bank, dismiss, and share anonymously into a suburb leaderboard.

## Repository Layout

```text
wattnow/
  apps/
    backend/        Node.js, Express, Postgres API for Railway
    frontend/       Base44 React/Vite app
  docs/
    ARCHITECTURE.md
    BASE44_USE_CASE.md
    FEATURES.md
    TECHNICAL_DOCUMENT.md
    assets/
  docker-compose.yml
  package.json
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Base44 export, React 18, Vite, Tailwind, shadcn/Radix UI, React Query |
| Backend | Node.js 20, Express, Multer, pdf-parse |
| Data | PostgreSQL, JSONB for flexible bill extraction and coaching payloads |
| Deployment | Railway backend service plus Railway Postgres |
| Product workflow | Base44 for rapid frontend iteration and entity modeling |

## Architecture

```mermaid
flowchart LR
  User["Household user"] --> Base44["Base44 React frontend"]
  Base44 --> API["Railway Node/Express API"]
  API --> PG[("Railway Postgres")]
  API --> Bill["Bill parser and baseline engine"]
  API --> Coach["Coaching, plan, price, savings modules"]
  Coach --> API
  API --> Base44
```

## Local Development

```bash
docker compose up -d postgres
npm install --workspace @wattnow/backend
npm install --workspace @wattnow/frontend
cp apps/backend/.env.example apps/backend/.env
npm run db:migrate --workspace @wattnow/backend
npm run dev --workspace @wattnow/backend
npm run dev --workspace @wattnow/frontend
```

## Hackathon Demo Flow

1. Start the backend and frontend.
2. Use the demo bill endpoint or upload the included sample bill in `docs/assets/Origin Standing Bill Example.pdf`.
3. Confirm WattNow extracts usage, cost, provider, and bill period.
4. Open the app and move through Now, Plan, Bill, Savings, and Settings screens.
5. Bank a savings action and share anonymized savings into the suburb leaderboard.

## Deployment Summary

The intended deployment is:

1. GitHub repository with this monorepo.
2. Railway backend service using `apps/backend` as the service root.
3. Railway Postgres plugin exposed through `DATABASE_URL`.
4. Base44 frontend connected through the GitHub integration and configured to call the Railway API.

See [docs/TECHNICAL_DOCUMENT.md](docs/TECHNICAL_DOCUMENT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full submission notes.
