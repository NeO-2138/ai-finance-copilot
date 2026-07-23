# Budget Buddy Project Status

Inspection date: 2026-07-24

## Product goal

Budget Buddy is an AI-powered personal budgeting application that helps users track income, expenses, budgets, savings patterns, and AI-assisted money insights.

The product should feel like a friendly finance coach, while clearly avoiding licensed financial-adviser claims.

## Current status

Budget Buddy is live in production, not just a local MVP anymore. Frontend is deployed on Vercel, backend on Azure Container Apps, both wired to a live Supabase project and a live Azure AI Foundry deployment. Full end-to-end flow (sign up -> real transaction data -> BudgetBuddyAI answering with real numbers) was manually verified working in production on 2026-07-23 - see Validation status.

- Frontend: `https://ai-finance-copilot-omega.vercel.app`
- Backend: `https://budget-buddy-api.victorioussand-34f59fc2.japaneast.azurecontainerapps.io`

The app can:

- Show a branded dashboard shell
- Track transactions locally
- Add, edit, delete, search, filter, and sort transactions
- Import transactions from a generic CSV, or a DBS/POSB digibank export (auto-detected and converted; lands as "Uncategorized" since bank exports don't include a category)
- Flag uncategorized imported transactions with a "Review them" shortcut on the Transactions page
- Show 10 transactions at a time in the transaction list with a Show more / Show less control
- Track budget categories locally
- Track savings goals locally
- Persist local demo data in the browser
- Calculate dashboard totals from transaction data
- Show charts for spending, income vs expenses, trends, and budget progress, sourced from live Supabase data when signed in (falls back to local demo data otherwise)
- Generate rule-based insight cards from transactions and budgets
- Answer free-text budgeting questions ("Can I afford a $1,500 vacation next month?") on a dedicated BudgetBuddyAI chat page, through a FastAPI backend that fetches the user's real transactions/budgets from Supabase and calls Azure AI Foundry
- Scaffold Supabase auth, profile sync, transaction sync, budget sync, savings goal sync, database tables, and RLS policies

## Current technology stack

- Frontend: React, Vite, JavaScript
- Styling: Tailwind CSS
- Auth/database foundation: Supabase (live project connected)
- Charts: Recharts
- CSV parsing: Papa Parse
- Backend: FastAPI (Python), in `backend/` - verifies the user's Supabase access token via JWKS, fetches their data via RLS-scoped Supabase queries, and calls Azure AI Foundry
- AI integration: FastAPI backend calling Azure AI Foundry's OpenAI-compatible v1 Responses API directly via `httpx` (live deployment connected, model: `gpt-5-mini`). An earlier OpenAI-via-Supabase-Edge-Function path was removed - Azure AI Foundry is now the only AI path.
- Validation: ESLint and Vite production build for the frontend; live end-to-end test for the backend (see Validation status)

## Completed MVP features

- Budget Buddy branding and responsive app shell
- Dashboard, Transactions, Budgets, Insights, and Account pages
- Supabase auth foundation with session status and sign out
- Protected-feature prompts for signed-out users
- Account profile section and profile preference sync
- Supabase schema with user-owned tables and Row Level Security
- Transaction form
- Transaction edit and delete actions
- Transaction search, filters, and sorting
- CSV transaction import
- Budget category add/update controls
- Local budget and transaction persistence
- Dashboard summary calculations
- Financial charts
- Rule-based insight engine
- Savings goals page with local progress tracking
- Supabase sync for savings goals (fetch/create/delete, RLS-scoped `savings_goals` table)
- Public README rewritten for the actual project
- Custom themed dropdown component (`src/components/ui/Select.jsx`) replacing all native `<select>` elements, which rendered with OS-default (non-themeable) popup styling
- Hidden native number-input spinner arrows globally so number fields match the dark theme
- FastAPI backend (`backend/`) with Supabase JWT verification (via JWKS), RLS-scoped Supabase queries (no service-role key used), deterministic finance calculations mirrored from the frontend, an Azure AI Foundry client, and a `POST /api/insights/ask` endpoint
- BudgetBuddyAI chat page (`src/pages/BudgetBuddyAiPage.jsx`) - dedicated page (moved off the Insights page), chat bubbles, progressive-reveal answers, animated "thinking" indicator, wired to the backend - live-tested working with a real Supabase project and real Azure AI Foundry deployment
- System prompt tuned so small talk ("hi", "what's your name") gets a short direct answer instead of a full financial data dump
- Live Supabase project created, `schema.sql` applied, and connected via `.env.local` / `backend/.env`
- Live Azure AI Foundry project connected (`gpt-5-mini` deployment)
- Removed the OpenAI-via-Supabase-Edge-Function insight path (`supabase/functions/generate-insights`, `src/services/aiInsightsService.js`, and the "OpenAI coach" UI block) - it was never deployed and is superseded by the Azure AI Foundry backend
- DBS/POSB CSV import (`src/components/transactions/TransactionCsvImport.jsx`) - detects the bank's header by column name (not fixed position) so a reordered/renamed column doesn't silently break it; verified against a real 681-row DBS export with zero parse errors
- Removed unused Vite/CRA boilerplate: `src/App.css`, `src/assets/vite.svg`, `src/assets/react.svg`, `src/assets/hero.png` (none were imported anywhere)
- Backend pytest suite (`backend/tests/`) - covers `finance.py` math, `auth.py` JWT verification branches (missing token, unconfigured Supabase, invalid/expired signature, missing subject claim), `azure_ai.py` request/response handling, and the `/api/insights/ask` + `/api/health` endpoints via `TestClient` with mocked Supabase/Azure calls. Written by hand-reviewing every call signature against the real source since this sandbox can't reach PyPI to actually run pytest - run `pip install -r backend/requirements-dev.txt && pytest` locally to confirm.
- `.github/workflows/ci.yml` - runs frontend lint/test/build and backend pytest on every push/PR to `main`
- Automated backend redeploys via `.github/workflows/deploy-backend.yml` - on every push to `main` touching `backend/`, GitHub's runner builds the Docker image, pushes it to Azure Container Registry, then updates the Container App to the new image. Uses a service-principal client secret (`AZURE_CREDENTIALS`, `ACR_USERNAME`, `ACR_PASSWORD` repo secrets) rather than OIDC, since the Portal's own OIDC-based Continuous Deployment failed twice with `AADSTS700213`. One-time setup steps documented in `backend/README.md`. Frontend already auto-deploys on push via Vercel.
- Dashboard and Insights pages now share a `useLiveFinanceData` hook (`src/hooks/useLiveFinanceData.js`) that fetches transactions and budget categories from Supabase when signed in, same fetch-then-local-fallback pattern already used by Transactions/Budgets pages - closes the gap where only BudgetBuddyAI read live data.
- Backend `Dockerfile` now honors `$PORT` if set (falls back to 8000), and `backend/.dockerignore` keeps `.venv`/tests/secrets out of the image
- Documented concrete deployment steps for both halves: Azure Container Apps (`backend/README.md`, `az containerapp up`) and Vercel (root `README.md`, auto-detected Vite build)
- **Backend deployed live** to Azure Container Apps (Japan East, resource group `rg-tangnanhkyeng70-0738`, app `budget-buddy-api`, image built locally with Docker and pushed to the `budgetbuddy` Azure Container Registry - `az containerapp up --source .` couldn't be used because ACR Tasks/remote build is blocked on the Azure for Students subscription tier). Ingress target port fixed to 8000 to match the app (it defaulted to 80 from the initial quickstart placeholder and had to be corrected along with the container's health probes).
- **Frontend deployed live** to Vercel, with two fixes needed post-import: a `.vercelignore`/`vercel.json`-then-Project-Settings fix so Vercel's monorepo scanner stops treating `backend/` as a second deployable service (Framework Preset had to be manually changed from "Services" back to "Vite" in Project Settings after the fact), and re-adding the three `VITE_*` environment variables **without** the "Sensitive" flag (Vercel's Sensitive vars are write-only and aren't available during the build step, so Vite couldn't inline them - the app rendered but auth/API calls failed with "Invalid value" until this was fixed).
- `ALLOWED_ORIGINS` on the backend updated to the real Vercel production domain (not the per-deployment preview URL, which is a different origin and would still get CORS-blocked).

## Not done yet

- Full browser QA beyond the one manual production smoke test (sign-up, BudgetBuddyAI with real data) - other pages/flows (budgets, savings, subscriptions, CSV import) haven't been re-tested against the live deployment yet
- Confirming the backend pytest suite actually passes - still never executed anywhere. This sandbox still can't reach PyPI (`pip install` gets a 403 from the proxy), so run `pip install -r backend/requirements-dev.txt && pytest` locally from `backend/`. It will also now run automatically in CI (`ci.yml`) on the next push to `main` - check the Actions tab after pushing.
- The new `deploy-backend.yml` workflow needs its one-time GitHub secrets added (`AZURE_CREDENTIALS`, `ACR_USERNAME`, `ACR_PASSWORD`) before it can actually run - see `backend/README.md` "Deployment - automated redeploys". Until those are added, backend redeploys still need the manual `docker build`/`docker push`/`az containerapp update` sequence.
- Stronger loading, empty, and error states across every sync action
- Chart code-splitting to reduce bundle size
- More complete responsive polish
- Real bank account linking (Plaid-style) - researched for Singapore/DBS specifically; no aggregator integration is practical for a solo developer right now, so CSV import is the supported path instead

## Security model

- Supabase Row Level Security policies scope rows to `auth.uid()`.
- Frontend code uses only publishable Supabase configuration; it never holds an AI provider key.
- Azure AI Foundry calls are routed through the FastAPI backend; the frontend calls the backend, the backend calls Azure. The Azure API key only ever lives in `backend/.env`.
- The backend forwards each user's own Supabase access token on every Supabase query, so Row Level Security scopes the data - the backend does not use (and does not need) a Supabase service-role key.
- The backend verifies each Supabase access token's signature against Supabase's public JWKS endpoint before trusting the `user_id` in it (see `backend/app/auth.py`) - Supabase signs new tokens with an asymmetric key by default, so a static shared secret isn't used.
- AI is used for explanation and coaching only; financial calculations remain deterministic app logic (mirrored in Python in `backend/app/finance.py`).
- `.env.local`, `backend/.env`, and real secrets should never be committed.

## Validation status

Most recent validation:

- **Production end-to-end test (2026-07-23)**: signed up a new account on the live Vercel frontend, confirmed Supabase auth works against production env vars, then asked BudgetBuddyAI "Can I afford a $1,500 vacation next month?" on the live site and got a grounded answer using real numbers ("$925.17 available... Transport is already over budget"). Confirms the complete production chain: Vercel -> Azure Container Apps backend -> JWKS token verification -> RLS-scoped Supabase query -> Azure AI Foundry call -> response rendered in the UI.
- `az containerapp` deployment verified directly: `GET /api/health` on the production backend URL returns `{"status":"ok","supabaseConfigured":true,"azureAiConfigured":true}`.
- `npm run lint` last confirmed passing 2026-07-20; not re-verified since in any sandbox - `node_modules` in this AI sandbox was installed on Windows (`@rolldown/binding-win32-x64-msvc` present, no Linux binding), so `npm run build` and `npx vitest run` fail immediately there with a native-binding error, and `eslint` itself times out in that environment. The frontend changes since then (`RecentTransactions.jsx`, `TransactionsPage.jsx`, `Select.jsx`, `DashboardHero.jsx`, `DashboardPage.jsx`) were reviewed by hand instead, and the Vercel production build itself succeeded (confirms `npm run build` works fine on a real machine - the sandbox issue was never about the code). Worth running `npm run lint` locally at some point to confirm cleanly.
- Backend pytest suite: still never executed anywhere (see "Not done yet") - the fact that the deployed backend works correctly in production is strong indirect evidence the core logic is sound, but the tests themselves remain unverified. `backend/app/__init__.py`, `backend/app/routers/__init__.py`, and `backend/tests/__init__.py` were found missing from disk on 2026-07-24 (likely deleted by hand at some point) and restored from git - their absence would have broken `pytest` test collection, so this was worth fixing before treating "run pytest" as a simple next step.
- `npm run lint` re-confirmed passing 2026-07-24. `npm run build` still can't be verified in this sandbox (same `@rolldown/binding-linux-x64-gnu` native-binding gap as before - `node_modules` here only has the Windows binding) - not a code issue, just this sandbox's environment.

Known warning:

- The production bundle is currently larger than 500 kB because charting dependencies are bundled into the main app. This is not a build failure. A future optimization can code-split the Insights page.

## Git status summary

`feature/savings-goals-supabase-sync` was merged into `main` and pushed; `main` is the deployed branch on both Vercel (auto-deploy on push) and Azure Container Apps (auto-deploy once `deploy-backend.yml`'s secrets are added, manual `docker build`/`push`/`az containerapp update` until then - see "Not done yet"). Latest work on `main` (as of 2026-07-24, not yet pushed - this sandbox can't reach github.com): the `useLiveFinanceData` hook wiring Dashboard/Insights to live Supabase data, and `.github/workflows/deploy-backend.yml` plus its `backend/README.md` setup docs. Earlier pushed work: Supabase sync for savings goals, the FastAPI + Azure AI Foundry backend, removal of the unused OpenAI Edge Function path, BudgetBuddyAI's own chat page, DBS/POSB CSV import, transaction list pagination, an uncategorized-transactions quick filter, a Vite-boilerplate cleanup pass, the backend pytest suite, CI (`ci.yml`), deployment docs, the dashboard "Add transaction" button fix, the BudgetBuddyAI reply-truncation fix, and the full production deployment itself (backend port/probe fixes, `.vercelignore`/`vercel.json`/Framework Preset fixes, non-Sensitive env vars, `ALLOWED_ORIGINS` cross-wiring).

Other local branches present: `codex/savings-goals-sync`, `codex/subscription-reminders`, `backup/before-squash-b1ad09d`.

The GitHub remote is `https://github.com/Neoodle/ai-finance-copilot.git` (username changed from `NeO-2138` to `Neoodle` at some point - the old URL still works via GitHub's redirect, but run `git remote set-url origin https://github.com/Neoodle/ai-finance-copilot.git` locally to update it). This AI sandbox's network cannot reach github.com to push (proxy returns 403 on CONNECT) - all pushes in this project happen from the user's own machine. **Run `git pull` then `git push` on your machine to sync the two new commits above.**

## Recommended next tasks

1. Pull the latest commits on your machine and push, so the two new commits (live-data hook, deploy-backend.yml) reach GitHub.
2. Add the `AZURE_CREDENTIALS`, `ACR_USERNAME`, and `ACR_PASSWORD` GitHub repo secrets so `deploy-backend.yml` can actually run (steps in `backend/README.md`).
3. Run `pip install -r backend/requirements-dev.txt && pytest` locally (from `backend/`) to finally confirm the backend test suite passes - or just push and check the Actions tab, since `ci.yml` now runs it automatically.
4. Full manual browser QA of the live production site beyond auth + BudgetBuddyAI - budgets, savings, subscriptions, CSV import, all against the real deployed environment.
5. Custom domain, if wanted, instead of the `.vercel.app` / `.azurecontainerapps.io` default URLs.
