"""Fetches a signed-in user's financial data from Supabase.

Mirrors the queries the React frontend already makes in
src/services/transactionsService.js and src/services/budgetsService.js,
so the numbers the AI reasons over match what the user sees on screen.

Every call here forwards the user's own Supabase access token (see
auth.py), so Row Level Security scopes every query to that user. This
backend never uses a service-role key and never needs one.
"""

from datetime import date
from typing import Any

from supabase import Client, create_client

from app.config import Settings


def get_client_for_user(access_token: str, settings: Settings) -> Client:
    client = create_client(settings.supabase_url, settings.supabase_anon_key)
    # Forward the user's own JWT so Postgres RLS (auth.uid()) scopes every
    # query below to their rows only - not a service-role bypass.
    client.postgrest.auth(access_token)
    return client


def _extract_category_name(row: dict[str, Any]) -> str:
    category = row.get("categories")
    if isinstance(category, list):
        category = category[0] if category else None
    if isinstance(category, dict):
        return category.get("name") or "Other"
    return "Other"


def fetch_recent_transactions(
    client: Client, limit: int = 50
) -> list[dict[str, Any]]:
    response = (
        client.table("transactions")
        .select("id, type, amount, description, transaction_date, categories(name)")
        .order("transaction_date", desc=True)
        .limit(limit)
        .execute()
    )

    return [
        {
            "id": row["id"],
            "type": row["type"],
            "description": row["description"],
            "category": _extract_category_name(row),
            "amount": float(row["amount"]),
            "date": row["transaction_date"],
        }
        for row in response.data or []
    ]


def _current_month_bounds() -> tuple[str, str]:
    today = date.today()
    month_start = date(today.year, today.month, 1)

    # First day of the following month, handling December -> January.
    if today.month == 12:
        next_month_start = date(today.year + 1, 1, 1)
    else:
        next_month_start = date(today.year, today.month + 1, 1)

    return month_start.isoformat(), next_month_start.isoformat()


def fetch_current_month_budget_categories(
    client: Client, user_id: str
) -> list[dict[str, Any]]:
    month_start, next_month_start = _current_month_bounds()

    budget_response = (
        client.table("budgets")
        .select("id, month")
        .eq("user_id", user_id)
        .eq("month", month_start)
        .limit(1)
        .execute()
    )

    budgets = budget_response.data or []
    if not budgets:
        return []

    budget_id = budgets[0]["id"]

    categories_response = (
        client.table("budget_categories")
        .select("id, category_name, spending_limit")
        .eq("budget_id", budget_id)
        .order("category_name")
        .execute()
    )

    spent_response = (
        client.table("transactions")
        .select("amount, categories(name)")
        .eq("type", "expense")
        .gte("transaction_date", month_start)
        .lt("transaction_date", next_month_start)
        .execute()
    )

    spent_by_category: dict[str, float] = {}
    for row in spent_response.data or []:
        category_name = _extract_category_name(row)
        spent_by_category[category_name] = spent_by_category.get(
            category_name, 0.0
        ) + float(row["amount"])

    return [
        {
            "name": category["category_name"],
            "limit": float(category["spending_limit"]),
            "spent": spent_by_category.get(category["category_name"], 0.0),
        }
        for category in categories_response.data or []
    ]
