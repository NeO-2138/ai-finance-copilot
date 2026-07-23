# Supabase setup

This folder contains the database foundation for Budget Buddy.

## Files

- `schema.sql`: creates the MVP tables, indexes, constraints, and Row Level Security policies.

AI insight generation now happens in the FastAPI backend (`backend/`),
which calls Azure AI Foundry. An earlier OpenAI-via-Supabase-Edge-Function
path was removed - see `backend/README.md`.

## Tables

- `profiles`: one profile row per authenticated user.
- `categories`: user-owned income and expense categories.
- `transactions`: user-owned income and expense records.
- `budgets`: user-owned monthly budget containers.
- `budget_categories`: category spending limits inside a monthly budget.
- `savings_goals`: user-owned savings goals with target amount and progress.

## Security model

All tables enable Row Level Security.

Each policy checks the authenticated user with `auth.uid()` so users can only read or change their own rows.

Do not use a Supabase service-role or secret key in frontend code.

## How to use

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Review `schema.sql`.
4. Run the SQL.
5. Copy `.env.example` to `.env.local`.
6. Add your Supabase URL and publishable key to `.env.local`.

Never commit `.env.local`.
