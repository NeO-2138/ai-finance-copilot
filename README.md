# Budget Buddy

Budget Buddy is an AI-powered personal budgeting application.

The goal is to help users understand where their money is going, track income and expenses, manage monthly budgets, monitor spending limits, and receive friendly AI-generated budgeting suggestions.

Budget Buddy should feel like a calm personal finance coach. It should not present itself as a licensed financial adviser.

## Current project status

This project is currently in the early setup stage.

Already available:

- React app created with Vite
- Tailwind CSS connected
- ESLint configured
- Basic Budget Buddy branding on the starter screen
- Initial source folders for future components

Not implemented yet:

- Authentication
- Supabase database
- Transactions
- Budgets
- Charts
- CSV import
- AI insights
- Deployment configuration

For a more detailed inspection, see [PROJECT_STATUS.md](./PROJECT_STATUS.md).

## Tech stack

Current stack:

- React
- Vite
- JavaScript
- Tailwind CSS
- ESLint
- npm

Planned MVP stack:

- Supabase Authentication
- Supabase PostgreSQL database
- Supabase Row Level Security
- Papa Parse for CSV imports
- Recharts for charts
- Vercel AI SDK with a suitable AI model
- Vercel for deployment

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

Vite will print a local development URL in the terminal, usually similar to:

```text
http://localhost:5173/
```

Open that URL in your browser to view the app.

## Available scripts

```bash
npm run dev
```

Starts the local development server.

```bash
npm run build
```

Creates a production build in the `dist/` folder.

```bash
npm run lint
```

Runs ESLint to check the code for common problems.

```bash
npm run preview
```

Serves the production build locally after running `npm run build`.

## Project structure

```text
src/
├── assets/
├── components/
│   ├── charts/
│   ├── layout/
│   └── ui/
├── features/
├── hooks/
├── lib/
├── pages/
├── services/
├── styles/
├── App.jsx
├── index.css
└── main.jsx
```

Expected purpose of the main folders:

- `components/`: reusable visual components
- `components/ui/`: small shared UI parts such as buttons, cards, and inputs
- `components/layout/`: page layout pieces such as navbars and app shells
- `components/charts/`: chart components for spending and budget views
- `features/`: larger feature areas such as transactions, budgets, and insights
- `hooks/`: reusable React hooks
- `lib/`: setup code for libraries, such as Supabase or AI clients
- `pages/`: route-level screens
- `services/`: functions that communicate with APIs or the database
- `styles/`: shared styling files

## Environment variables

No environment variables are required yet.

When Supabase and AI features are added, the project will likely need variables such as:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
OPENAI_API_KEY
GOOGLE_GENERATIVE_AI_API_KEY
```

Important security rules:

- Do not commit `.env` files.
- Do not put private AI API keys directly in browser code.
- Do not expose a Supabase service-role key in frontend code.
- Only use `VITE_` variables for values that are safe to expose to the browser.

## MVP feature plan

The first production-quality version should focus on:

1. Authentication
2. Dashboard
3. Transactions
4. CSV import
5. Budgets
6. Charts
7. AI insights
8. Supabase database security
9. Deployment

Future features such as receipt scanning, bank API connections, shared household budgets, and subscription detection should wait until the MVP is stable.

## Financial and AI safety

Budget Buddy should calculate financial totals with normal application code, not AI.

Use code for:

- Total income
- Total expenses
- Remaining budget
- Category totals
- Budget progress
- End-of-month estimates

AI can explain patterns and suggest improvements, but it should not be the source of truth for financial calculations.

AI-generated insights must be clearly labelled as suggestions, not professional financial advice.

## Beginner notes

If you are new to React:

- `src/main.jsx` starts the React app.
- `src/App.jsx` contains the main app component.
- `src/index.css` imports Tailwind CSS.
- `package.json` lists scripts and installed packages.
- `vite.config.js` configures Vite and plugins.

Think of React components as reusable building blocks. Budget Buddy will eventually be made from many small components, such as transaction forms, budget cards, chart panels, and dashboard summaries.

## Recommended next task

Build a simple Budget Buddy app shell with:

- A friendly landing/dashboard layout
- A header
- Placeholder dashboard cards
- A responsive page structure

This gives the project a real visual foundation before adding authentication and database features.
