-- Budget Buddy initial Supabase schema
--
-- Run this file in the Supabase SQL editor when you are ready to create the
-- first real database tables. It is intentionally limited to the MVP tables
-- needed for profiles, transactions, categories, and monthly budgets.
--
-- Security model:
-- - Every app table has Row Level Security enabled.
-- - Users can only access rows where user_id matches auth.uid().
-- - The frontend must never send or use a service-role key.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_currency text not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_preferred_currency_length check (char_length(preferred_currency) = 3)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_not_empty check (char_length(trim(name)) > 0),
  constraint categories_type_valid check (type in ('income', 'expense')),
  constraint categories_user_name_type_unique unique (user_id, name, type)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  type text not null,
  amount numeric(12, 2) not null,
  description text not null,
  transaction_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_type_valid check (type in ('income', 'expense')),
  constraint transactions_amount_positive check (amount > 0),
  constraint transactions_description_not_empty check (char_length(trim(description)) > 0)
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  name text not null default 'Monthly budget',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budgets_name_not_empty check (char_length(trim(name)) > 0),
  constraint budgets_month_is_first_day check (date_trunc('month', month)::date = month),
  constraint budgets_user_month_unique unique (user_id, month)
);

create table if not exists public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  category_name text not null,
  spending_limit numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budget_categories_name_not_empty check (char_length(trim(category_name)) > 0),
  constraint budget_categories_limit_positive check (spending_limit > 0),
  constraint budget_categories_budget_name_unique unique (budget_id, category_name)
);

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(12, 2) not null,
  current_amount numeric(12, 2) not null default 0,
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint savings_goals_name_not_empty check (char_length(trim(name)) > 0),
  constraint savings_goals_target_positive check (target_amount > 0),
  constraint savings_goals_current_not_negative check (current_amount >= 0)
);

create index if not exists categories_user_id_idx on public.categories(user_id);
create index if not exists transactions_user_id_idx on public.transactions(user_id);
create index if not exists transactions_user_date_idx on public.transactions(user_id, transaction_date desc);
create index if not exists transactions_category_id_idx on public.transactions(category_id);
create index if not exists budgets_user_id_idx on public.budgets(user_id);
create index if not exists budget_categories_user_id_idx on public.budget_categories(user_id);
create index if not exists budget_categories_budget_id_idx on public.budget_categories(budget_id);
create index if not exists savings_goals_user_id_idx on public.savings_goals(user_id);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.budget_categories enable row level security;
alter table public.savings_goals enable row level security;

drop policy if exists "Users can view their own profile." on public.profiles;
create policy "Users can view their own profile."
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can insert their own profile." on public.profiles;
create policy "Users can insert their own profile."
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile." on public.profiles;
create policy "Users can update their own profile."
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Users can view their own categories." on public.categories;
create policy "Users can view their own categories."
on public.categories for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own categories." on public.categories;
create policy "Users can insert their own categories."
on public.categories for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own categories." on public.categories;
create policy "Users can update their own categories."
on public.categories for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own categories." on public.categories;
create policy "Users can delete their own categories."
on public.categories for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own transactions." on public.transactions;
create policy "Users can view their own transactions."
on public.transactions for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own transactions." on public.transactions;
create policy "Users can insert their own transactions."
on public.transactions for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own transactions." on public.transactions;
create policy "Users can update their own transactions."
on public.transactions for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own transactions." on public.transactions;
create policy "Users can delete their own transactions."
on public.transactions for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own budgets." on public.budgets;
create policy "Users can view their own budgets."
on public.budgets for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own budgets." on public.budgets;
create policy "Users can insert their own budgets."
on public.budgets for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own budgets." on public.budgets;
create policy "Users can update their own budgets."
on public.budgets for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own budgets." on public.budgets;
create policy "Users can delete their own budgets."
on public.budgets for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own budget categories." on public.budget_categories;
create policy "Users can view their own budget categories."
on public.budget_categories for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own budget categories." on public.budget_categories;
create policy "Users can insert their own budget categories."
on public.budget_categories for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own budget categories." on public.budget_categories;
create policy "Users can update their own budget categories."
on public.budget_categories for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own budget categories." on public.budget_categories;
create policy "Users can delete their own budget categories."
on public.budget_categories for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own savings goals." on public.savings_goals;
create policy "Users can view their own savings goals."
on public.savings_goals for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own savings goals." on public.savings_goals;
create policy "Users can insert their own savings goals."
on public.savings_goals for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own savings goals." on public.savings_goals;
create policy "Users can update their own savings goals."
on public.savings_goals for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own savings goals." on public.savings_goals;
create policy "Users can delete their own savings goals."
on public.savings_goals for delete
to authenticated
using ((select auth.uid()) = user_id);
