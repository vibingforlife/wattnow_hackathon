# WattNow Frontend

Base44-exported React/Vite frontend for the WattNow hackathon demo.

## Local Run

```bash
cd apps/frontend
npm install
cp ../../.env.example .env.local
npm run dev
```

The local app runs on the Vite URL printed in the terminal.

## Runtime API Target

The frontend API client defaults to the deployed Railway API:

```text
https://watt-the-hack-demo-production.up.railway.app
```

For demos, testers can override the API base URL in browser storage with:

```js
localStorage.setItem("wn_api_base_url", "http://localhost:4000");
```

## Base44 Assets

Base44 configuration and entity schemas live in `base44/`:

| File | Purpose |
| --- | --- |
| `base44/config.jsonc` | Base44 install, build, serve, and output commands. |
| `base44/entities/UserProfile.jsonc` | Customer email, API base URL, and lite mode profile data. |
| `base44/entities/BillProfile.jsonc` | Normalized bill facts returned by the Railway API. |
| `base44/entities/SavingsAction.jsonc` | Saved action status for pending, banked, and dismissed moves. |

See [../../docs/BASE44_USE_CASE.md](../../docs/BASE44_USE_CASE.md) for the full Base44 use case.
