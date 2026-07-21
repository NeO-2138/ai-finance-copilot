# Budget Buddy

Budget Buddy is an AI-powered personal budgeting web app for tracking income, expenses, monthly budgets, and spending patterns.

It is built as a student SaaS/hackathon-style project with a friendly finance-coach feel. The app calculates money totals with normal deterministic code first, then uses AI only to explain patterns and suggest next steps.

> Budget Buddy provides budgeting suggestions and educational insights only. It is not a licensed financial adviser.

## What the app does now

- Dashboard summary cards for income, expenses, remaining budget, and estimated savings
- Local transaction tracking with add, edit, delete, search, filter, sort, and CSV import
- Local budget category controls with spending progress
- Local browser persistence so demo data survives refreshes
- Supabase authentication foundation
- Supabase database schema with Row Level Security policies
- Supabase sync services for profiles, transactions, budgets, and savings goals
- Account profile preferences
- Savings goal tracking with progress summaries, synced to Supabase
- Subscription tracking with renewal reminders
- Spending charts powered by Recharts
- Rule-based financial insights calculated from real transaction and budget data
- BudgetBuddyAI, a dedicated chat page for free-text financial questions, answered by a FastAPI backend that pulls your real Supabase data and calls Azure AI Foundry (see `backend/README.md`)

## Tech stack

Frontend:

- React
- Vite
- JavaScript
- Tailwind CSS
- Supabase
- Recharts
- Papa Parse
- Vitest
- ESLint
- npm

Backend (`backend/`):

- FastAPI (Python)
- Azure AI Foundry (OpenAI-compatible v1 Responses API)
- Supabase (RLS-scoped queries, no service-role key)

## Project structure

```text
src/
├── components/
│   ├── auth/
│   ├── budgets/
│   ├── charts/
│   ├── dashboard/
│   ├── insights/
│   ├── layout/
│   ├── profile/
│   ├── savings/
│   ├── subscriptions/
│   ├── transactions/
│   └── ui/
├── data/
├── features/
├── hooks/
├── lib/
├── pages/
├── services/
├── styles/
├── utils/
├── App.jsx
├── index.css
└── main.jsx

supabase/
├── schema.sql
└── README.md

backend/
├── app/
│   ├── routers/
│   │   └── insights.py
│   ├── auth.py
│   ├── azure_ai.py
│   ├── config.py
│   ├── finance.py
│   ├── main.py
│   └── supabase_data.py
├── requirements.txt
├── Dockerfile
└── README.md
```

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

Run tests:

```bash
npm test
```

## Backend setup (Azure AI Foundry)

The BudgetBuddyAI chat page needs the FastAPI backend running.
See [backend/README.md](./backend/README.md) for full setup, including
how to create an Azure AI Foundry project if you don't have one yet.
Quick start:

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # fill in Supabase + Azure AI Foundry values
uvicorn app.main:app --reload --port 8000
```

Then set `VITE_BACKEND_URL=http://localhost:8000` in the frontend's
`.env.local` (see below).

## Mobile install

Budget Buddy now has basic PWA support. After deployment, users can open it on a phone and add it to their home screen.

On Android, use the browser install option. On iPhone, open the site in Safari, tap Share, then choose Add to Home Screen.

## Environment setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the Supabase browser-safe values, and the backend URL if you're
running the FastAPI backend:

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_BACKEND_URL=http://localhost:8000
```

## Database setup

The database foundation is in [supabase/schema.sql](./supabase/schema.sql).

It includes:

- `profiles`
- `categories`
- `transactions`
- `budgets`
- `budget_categories`
- `savings_goals`
- Row Level Security policies that scope data to the signed-in user

## CSV import format

The transaction importer accepts a generic CSV with these columns:

```text
type,description,category,amount,date
expense,Groceries,Food,74.50,2026-07-15
income,Part-time job,Income,850,2026-07-16
```

It also detects DBS/POSB digibank transaction export CSVs automatically
(columns like `Transaction Date`, `Description`, `Debit Amount`, `Credit
Amount`) and converts them, since bank exports don't use the app's own
format. DBS imports don't include a spending category, so they land as
`Uncategorized` - the Transactions page flags these with a "Review them"
shortcut so they're easy to sort afterward.

## Deployment (Vercel)

The frontend is a static Vite build with no server-side routing, so
Vercel's automatic framework detection handles it with no extra
config file needed:

1. Push this repo to GitHub, then in Vercel: **Add New -> Project ->
   Import** your repo.
2. Vercel auto-detects "Vite" - default Build Command (`npm run
   build` / `vite build`) and Output Directory (`dist`) are correct as-is.
3. Add these Environment Variables (Project Settings -> Environment
   Variables), same values as your `.env.local`:

   ```text
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   VITE_BACKEND_URL=<your deployed backend URL, e.g. from Azure Container Apps>
   ```

4. Deploy. On every push to `main`, Vercel rebuilds and redeploys
   automatically - no separate GitHub Actions step needed for the
   frontend.
5. Once deployed, go back to the backend and set its
   `ALLOWED_ORIGINS` to the Vercel URL Vercel gives you (see
   `backend/README.md`), or the backend's CORS policy will reject
   requests from the deployed site.

## Security notes

- Never commit `.env.local`, `backend/.env`, or real secret values.
- Never put a Supabase service-role key in frontend code (the backend doesn't use one either - it forwards the user's own access token instead).
- Never put an Azure AI Foundry API key in frontend code. The frontend only ever calls our own backend, never an AI provider directly.
- Financial totals are calculated by app code, not guessed by AI.
- AI output is treated as coaching text, not the source of truth.

## Current roadmap

1. Open a pull request for the current feature branch into `main` and merge.
2. Deploy the backend to Azure Container Apps and the frontend to Vercel (see the Deployment sections above and `backend/README.md`).
3. Add stronger loading and error states for Supabase sync.
4. Add form validation polish and confirmation states.
5. Unify the rule-based insights/charts with live Supabase data instead of local demo data.

## License

This project is currently private and does not include an open-source license yet.
