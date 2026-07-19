"""Deterministic financial math - mirrors src/utils/financeCalculations.js
and the savings-rate logic in src/utils/insightRules.js.

The AI model never invents these numbers. It only explains numbers this
module already calculated, which is the same "AI assists, never
replaces the math" rule the rest of Budget Buddy follows.
"""

from typing import Any


def calculate_transaction_summary(transactions: list[dict[str, Any]]) -> dict[str, float]:
    income = sum(t["amount"] for t in transactions if t["type"] == "income")
    expenses = sum(t["amount"] for t in transactions if t["type"] == "expense")
    remaining = income - expenses
    estimated_savings = max(remaining, 0.0)

    return {
        "income": round(income, 2),
        "expenses": round(expenses, 2),
        "remaining": round(remaining, 2),
        "estimatedSavings": round(estimated_savings, 2),
    }


def calculate_savings_rate(income: float, remaining: float) -> float | None:
    if income <= 0:
        return None
    return round((remaining / income) * 100)


def summarize_category_spending(transactions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    totals: dict[str, float] = {}
    for transaction in transactions:
        if transaction["type"] != "expense":
            continue
        totals[transaction["category"]] = totals.get(transaction["category"], 0.0) + transaction["amount"]

    return sorted(
        (
            {"category": category, "spent": round(spent, 2)}
            for category, spent in totals.items()
        ),
        key=lambda item: item["spent"],
        reverse=True,
    )


def build_financial_context(
    transactions: list[dict[str, Any]],
    budget_categories: list[dict[str, Any]],
) -> dict[str, Any]:
    """Bundles everything the AI needs to answer a question, without ever
    handing it raw, unbounded data - the transaction list is already
    trimmed by the caller (fetch_recent_transactions limit)."""

    summary = calculate_transaction_summary(transactions)
    savings_rate = calculate_savings_rate(summary["income"], summary["remaining"])

    return {
        "budgetCategories": budget_categories,
        "recentTransactions": transactions,
        "savingsRatePercent": savings_rate,
        "spendingByCategory": summarize_category_spending(transactions),
        "summary": summary,
    }
