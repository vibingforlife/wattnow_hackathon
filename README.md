# WattNow ⚡

> **The AI energy coach that turns electricity decisions into simple actions.**

Australia's energy transition has a hidden problem.

We're asking every household to think like an energy trader.

Tariffs. Solar. Batteries. Virtual Power Plants. EV charging. Feed-in rates. Dynamic pricing.

The average household is expected to make dozens of complex decisions that directly affect their power bill.

Most people don't want more information.

**They want confidence.**

WattNow is an AI energy coach that tells households the single best thing to do right now to save money.

---

## The Problem

Electricity is no longer static.

A kilowatt-hour can cost dramatically different amounts depending on:

* Time of day
* Tariff structure
* Solar generation
* Grid demand
* Retailer pricing
* Household energy assets

Yet households are still expected to make these decisions manually.

Current solutions provide:

❌ More dashboards
❌ More plans
❌ More comparisons
❌ More complexity

The result is decision fatigue.

Households leave hundreds of dollars on the table every year—not because they lack data, but because they lack clear guidance.

---

## Our Solution

### Watt: Your AI Energy Coach

Upload your electricity bill.

Within seconds Watt understands:

* Your retailer
* Your network
* Your tariff
* Your usage profile
* Your eligibility for energy programs

Watt combines this with live market conditions to answer one question:

> **"What's the best thing I can do right now?"**

Instead of presenting options, WattNow delivers decisions.

---

## Why This Matters

Australia is investing billions into:

* Rooftop solar
* Home batteries
* Virtual Power Plants
* Consumer Energy Resources

But adoption doesn't fail because the technology is bad.

It fails because consumers are overwhelmed.

WattNow solves the last-mile problem of the energy transition:

**Turning complexity into action.**

---

## Live Example

Sarah receives a $611 electricity bill.

Most platforms would tell her:

* Compare retailers
* Compare tariffs
* Consider solar
* Consider batteries
* Join a VPP

WattNow tells her:

✅ Shift hot water usage
✅ Change tariff
✅ Run appliances later tonight
❌ Skip a solar-sharing offer that would actually cost her money

One recommendation.

One decision.

One outcome.

---

## Built For Every Household

### Tier 0 — Tell Me

No smart home.

No hardware.

No subscriptions.

Watt simply tells you what to do.

> "Run the dishwasher now."

---

### Tier 1 — One Tap

Smart plugs and connected devices.

Watt turns recommendations into actions.

> Tap once. Save money.

---

### Tier 2 — Do It For Me

Battery. EV. Home energy hub.

Watt automates optimisation and reports the savings back.

> The hardware changes.
>
> The value doesn't.

More than half of Australian households fit Tier 0 today.

That means WattNow is useful immediately—not after buying thousands of dollars of equipment.

---

## What We Built

### AI Bill Intelligence

Upload a PDF bill and automatically extract:

* Retailer
* Network
* Tariff
* Usage
* Costs
* Billing period

### Real-Time Energy Coaching

Live recommendations powered by:

* Household context
* Pricing signals
* Tariff rules
* Savings calculations

### Personal Savings Plans

Every recommendation is ranked by:

* Estimated annual savings
* Effort required
* Confidence level

### Savings Tracking

Users can:

* Bank actions
* Track savings
* Build a long-term optimisation plan

### Community Leaderboards

Share savings anonymously with your suburb.

Turning individual wins into community momentum.

---

## Why We Win

Comparison sites answer:

> "Which plan is cheapest?"

WattNow answers:

> "What should I do right now?"

That's the difference.

| Traditional Tools      | WattNow                 |
| ---------------------- | ----------------------- |
| Information            | Decisions               |
| Static                 | Real-time               |
| One-off comparison     | Ongoing coaching        |
| Tariffs only           | Whole-home optimisation |
| Consumer does the work | AI does the thinking    |

---

## Business Model

The consumer product is free.

Every bill contributes anonymised intelligence about:

* Consumer behaviour
* Tariff friction
* Program adoption
* Battery uptake
* Energy sentiment

That intelligence is valuable to:

* Energy retailers
* Network operators
* VPP providers
* Battery companies
* Local governments
* Policymakers

Instead of every organisation commissioning separate research, WattNow creates a shared consumer intelligence layer for the energy sector.

---

## Vision

Today:

> AI Energy Coach

Tomorrow:

> Consumer Operating System for Energy

A future where millions of households participate in the energy transition without needing to become experts.

Where energy decisions become as simple as following directions in a navigation app.

Just as Waze changed how people move through cities,

**WattNow changes how people move through energy.**

---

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

---

## Tech Stack

* React + Vite
* Base44
* Node.js + Express
* PostgreSQL
* Railway
* PDF Bill Extraction
* AI Coaching Engine

---

## Impact

### SDG 7 — Affordable and Clean Energy

Help households reduce energy costs and participate in clean energy programs.

### SDG 12 — Responsible Consumption

Enable smarter energy usage through behavioural change.

### SDG 13 — Climate Action

Accelerate adoption of consumer energy resources and renewable participation.

---

## Team

Built at hackathon speed to prove a simple idea:

> People don't need more energy information.

> People need better energy decisions.

**WattNow ⚡**
