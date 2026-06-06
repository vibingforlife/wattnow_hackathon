# WattNow Features

## User Features

| Feature | Description | Primary screen/API |
| --- | --- | --- |
| Bill ingestion | Upload a bill PDF or paste extracted bill text. | Bill screen, `POST /api/bills/upload` |
| Demo bill seeding | Generate a polished bill baseline for live demos. | `POST /api/bills/demo` |
| Household baseline | Extract usage, cost, provider, bill period, and postcode. | `bill_ingestions` table |
| Now price status | Show current price, renewable percentage, forecast, and action suggestions. | Now screen, `GET /api/price/now` |
| Plan moves | Turn the latest bill into prioritized savings moves. | Plan screen, `GET /api/plan/:email` |
| Bank It actions | Save user actions as pending, banked, or dismissed. | Savings screen, `/api/savings/.../actions` |
| Savings summary | Calculate annualized savings from banked actions. | Savings screen, `GET /api/savings/:email` |
| Anonymous sharing | Share household patterns without email or bill files. | `POST /api/savings/:email/share` |
| Suburb leaderboard | Compare anonymized suburb-level savings. | `GET /api/leaderboard` |
| Base44 profile | Store customer email, API base URL, and lite mode preference. | Base44 `UserProfile` entity |

## Hackathon Judging Angles

| Theme | Evidence in repo |
| --- | --- |
| Practicality | Works with ordinary retailer bills and supports text fallback for demos. |
| Technical depth | Express API, Postgres schema, bill parsing, action persistence, and deploy docs. |
| User value | Converts confusing energy data into concrete household actions. |
| Responsible data use | Shares anonymized savings patterns only, not email or raw bill files. |
| Fast product iteration | Base44 frontend remains connected to GitHub and entity schemas. |
