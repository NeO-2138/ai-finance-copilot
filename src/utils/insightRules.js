import {
  calculateTransactionSummary,
  formatCurrency,
} from "./financeCalculations";

function getExpenseTotalsByCategory(transactions) {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((totals, transaction) => {
      const currentTotal = totals.get(transaction.category) ?? 0;
      totals.set(transaction.category, currentTotal + transaction.amountValue);
      return totals;
    }, new Map());
}

function createBudgetRiskInsight(budgetCategories) {
  const overBudgetCategory = budgetCategories
    .filter((category) => category.limit > 0 && category.spent > category.limit)
    .toSorted(
      (firstCategory, secondCategory) =>
        secondCategory.spent - secondCategory.limit -
        (firstCategory.spent - firstCategory.limit),
    )[0];

  if (!overBudgetCategory) {
    return null;
  }

  const overAmount = overBudgetCategory.spent - overBudgetCategory.limit;

  return {
    id: "budget-risk",
    label: "Budget alert",
    title: `${overBudgetCategory.name} is ${formatCurrency(overAmount)} over plan.`,
    body: `Pause or move one ${overBudgetCategory.name.toLowerCase()} purchase so the rest of your monthly plan stays easier to protect.`,
    tone: "rose",
  };
}

function createTopCategoryInsight(transactions) {
  const expenseTotals = getExpenseTotalsByCategory(transactions);
  const topCategory = Array.from(expenseTotals, ([category, amount]) => ({
    amount,
    category,
  })).toSorted((firstCategory, secondCategory) => secondCategory.amount - firstCategory.amount)[0];

  if (!topCategory) {
    return null;
  }

  return {
    id: "top-category",
    label: "Spending pattern",
    title: `${topCategory.category} is your biggest expense area.`,
    body: `You have spent ${formatCurrency(topCategory.amount)} there so far. Review the last few ${topCategory.category.toLowerCase()} transactions for easy trims.`,
    tone: "amber",
  };
}

function createSavingsInsight(transactions) {
  const { expenses, income, remaining } = calculateTransactionSummary(transactions);

  if (income === 0 && expenses === 0) {
    return {
      id: "empty-state",
      label: "First step",
      title: "Add transactions to unlock personalized insights.",
      body: "Once income and expenses are tracked, Budget Buddy can highlight spending patterns and budget risks.",
      tone: "sky",
    };
  }

  if (income === 0) {
    return {
      id: "missing-income",
      label: "Data check",
      title: "Add income so Budget Buddy can estimate savings.",
      body: "Expenses are tracked, but income is needed to calculate your remaining monthly buffer.",
      tone: "sky",
    };
  }

  if (remaining < 0) {
    return {
      id: "negative-buffer",
      label: "Cash flow alert",
      title: `Spending is ${formatCurrency(Math.abs(remaining))} above income.`,
      body: "Pick one flexible category to slow down first, then update your budget limits if this month is unusual.",
      tone: "rose",
    };
  }

  const savingsRate = Math.round((remaining / income) * 100);

  return {
    id: "savings-buffer",
    label: "Savings buffer",
    title: `You are keeping about ${savingsRate}% of income unspent.`,
    body:
      savingsRate >= 20
        ? "That is a strong cushion. Consider moving part of it toward a savings goal or emergency fund."
        : "Try protecting one small amount before spending decisions, even if it is just a starter savings goal.",
    tone: "emerald",
  };
}

export function createFinancialInsights(transactions, budgetCategories) {
  return [
    createBudgetRiskInsight(budgetCategories),
    createTopCategoryInsight(transactions),
    createSavingsInsight(transactions),
  ]
    .filter(Boolean)
    .slice(0, 3);
}
