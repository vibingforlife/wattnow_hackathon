# WattNow Backend

Node.js, Express, and Postgres API for the WattNow energy coaching demo.

## Local Run

From the repository root:

```bash
docker compose up -d postgres
cp apps/backend/.env.example apps/backend/.env
npm install --workspace @wattnow/backend
npm run db:migrate --workspace @wattnow/backend
npm run dev --workspace @wattnow/backend
```

The API runs on `http://localhost:4000`.

## Environment

| Variable | Purpose |
| --- | --- |
| `PORT` | API port. Railway injects this in production. |
| `DATABASE_URL` | Postgres connection string. Use Railway Postgres in production. |
| `AUTO_MIGRATE` | Runs `sql/schema.sql` at startup when `true`. |
| `CORS_ORIGIN` | Frontend origin allowlist. Use `*` for hackathon demos or the Base44 URL for production. |

## Railway Deployment

1. Create a Railway project from this GitHub repository.
2. Add a Postgres service.
3. Deploy the backend service from `apps/backend`.
4. Set `DATABASE_URL` from the Railway Postgres plugin.
5. Set `AUTO_MIGRATE=true`.
6. Set `CORS_ORIGIN` to the Base44 frontend URL, or `*` for the demo.
7. Confirm `/health` returns `database: "connected"`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Runtime and database health check. |
| `POST` | `/api/bills/demo` | Seed a realistic demo bill for a customer email. |
| `POST` | `/api/bills/upload` | Upload a bill file or pasted bill text. |
| `GET` | `/api/bills/latest` | Return the latest ingested bill. |
| `GET` | `/api/notifications/:customerEmail` | Return bill-driven coaching notifications. |
| `GET` | `/api/price/now` | Return current price status, renewable percentage, forecast, and actions. |
| `GET` | `/api/plan/:customerEmail` | Generate plan moves from the latest customer bill. |
| `GET` | `/api/savings/:customerEmail` | Return banked savings and saved actions. |
| `POST` | `/api/savings/:customerEmail/actions` | Upsert a savings action. |
| `PATCH` | `/api/savings/:customerEmail/actions/:moveId` | Update a savings action status. |
| `POST` | `/api/savings/:customerEmail/share` | Share anonymized savings patterns. |
| `GET` | `/api/leaderboard` | Return suburb savings leaderboard data. |
