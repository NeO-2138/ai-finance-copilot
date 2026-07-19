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
- Optional Supabase Edge Function path for OpenAI-generated insight summaries

## Tech stack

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
├── functions/
│   └── generate-insights/
├── schema.sql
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

## Mobile install

Budget Buddy now has basic PWA support. After deployment, users can open it on a phone and add it to their home screen.

On Android, use the browser install option. On iPhone, open the site in Safari, tap Share, then choose Add to Home Screen.

## Environment setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the Supabase browser-safe values:

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

For OpenAI insights, keep the OpenAI key server-side. Do not expose it with a `VITE_` prefix.

When using Supabase Edge Functions, set it as a Supabase secret:

```bash
supabase secrets set OPENAI_API_KEY=your_key_here
supabase functions deploy generate-insights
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

The transaction importer expects these columns:

```text
type,description,category,amount,date
expense,Groceries,Food,74.50,2026-07-15
income,Part-time job,Income,850,2026-07-16
```

## Security notes

- Never commit `.env.local` or real secret values.
- Never put a Supabase service-role key in frontend code.
- Never put an OpenAI API key in frontend code.
- Financial totals are calculated by app code, not guessed by AI.
- AI output is treated as coaching text, not the source of truth.

## Current roadmap

1. Add stronger loading and error states for Supabase sync.
2. Add form validation polish and confirmation states.
3. Add more component and interaction tests.
4. Apply the updated schema (new `savings_goals` table) to the live Supabase project.
5. Prepare production deployment.

## License

This project is currently private and does not include an open-source license yet.
