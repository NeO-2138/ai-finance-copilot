"""Tests for the deterministic financial math in app/finance.py.

These numbers are what the AI model is told to treat as ground truth, so
they're worth pinning down with plain unit tests independent of any
network access (Supabase, Azure).
"""

from app.finance import (
    build_financial_context,
    calculate_savings_rate,
    calculate_transaction_summary,
    summarize_category_spending,
)


def test_calculate_transaction_summary_basic():
    transactions = [
        {"type": "income", "amount": 1000.0},
        {"type": "expense", "amount": 400.0},
        {"type": "expense", "amount": 100.0},
    ]

    summary = calculate_transaction_summary(transactions)

    assert summary == {
        "income": 1000.0,
        "expenses": 500.0,
        "remaining": 500.0,
        "estimatedSavings": 500.0,
    }


def test_calculate_transaction_summary_overspent_clamps_savings_to_zero():
    transactions = [
        {"type": "income", "amount": 200.0},
        {"type": "expense", "amount": 350.0},
    ]

    summary = calculate_transaction_summary(transactions)

    assert summary["remaining"] == -150.0
    assert summary["estimatedSavings"] == 0.0


def test_calculate_transaction_summary_empty_list():
    summary = calculate_transaction_summary([])

    assert summary == {
        "income": 0.0,
        "expenses": 0.0,
        "remaining": 0.0,
        "estimatedSavings": 0.0,
    }


def test_calculate_transaction_summary_avoids_float_drift():
    # 0.1 + 0.2 famously lands on 0.30000000000000004 in floating point -
    # the rounding in calculate_transaction_summary should clean that up.
    transactions = [
        {"type": "income", "amount": 0.1},
        {"type": "income", "amount": 0.2},
    ]

    summary = calculate_transaction_summary(transactions)

    assert summary["income"] == 0.3


def test_calculate_savings_rate_normal():
    assert calculate_savings_rate(1000.0, 250.0) == 25


def test_calculate_savings_rate_rounds_to_nearest_whole_percent():
    assert calculate_savings_rate(300.0, 100.0) == 33


def test_calculate_savings_rate_zero_income_returns_none():
    assert calculate_savings_rate(0.0, 0.0) is None


def test_calculate_savings_rate_negative_income_returns_none():
    assert calculate_savings_rate(-50.0, 10.0) is None


def test_calculate_savings_rate_negative_remaining_is_negative_rate():
    assert calculate_savings_rate(200.0, -50.0) == -25


def test_summarize_category_spending_sorts_descending_and_ignores_income():
    transactions = [
        {"type": "expense", "category": "Food", "amount": 50.0},
        {"type": "expense", "category": "Transport", "amount": 200.0},
        {"type": "expense", "category": "Food", "amount": 25.0},
        {"type": "income", "category": "Salary", "amount": 1000.0},
    ]

    result = summarize_category_spending(transactions)

    assert result == [
        {"category": "Transport", "spent": 200.0},
        {"category": "Food", "spent": 75.0},
    ]


def test_summarize_category_spending_no_expenses_returns_empty_list():
    transactions = [{"type": "income", "category": "Salary", "amount": 500.0}]

    assert summarize_category_spending(transactions) == []


def test_build_financial_context_bundles_everything():
    transactions = [
        {"type": "income", "amount": 500.0, "category": "Income"},
        {"type": "expense", "amount": 100.0, "category": "Food"},
    ]
    budget_categories = [{"name": "Food", "limit": 200.0, "spent": 100.0}]

    context = build_financial_context(transactions, budget_categories)

    assert context["budgetCategories"] == budget_categories
    assert context["recentTransactions"] == transactions
    assert context["summary"]["income"] == 500.0
    assert context["summary"]["expenses"] == 100.0
    assert context["savingsRatePercent"] == 80
    assert context["spendingByCategory"] == [{"category": "Food", "spent": 100.0}]


def test_build_financial_context_no_income_has_no_savings_rate():
    transactions = [{"type": "expense", "amount": 50.0, "category": "Food"}]

    context = build_financial_context(transactions, [])

    assert context["savingsRatePercent"] is None
