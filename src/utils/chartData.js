export function createSpendingByCategoryData(transactions) {
  const spendingByCategory = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((totals, transaction) => {
      const currentTotal = totals.get(transaction.category) ?? 0;
      totals.set(transaction.category, currentTotal + transaction.amountValue);
      return totals;
    }, new Map());

  return Array.from(spendingByCategory, ([category, amount]) => ({
    category,
    amount,
  })).toSorted((firstCategory, secondCategory) => secondCategory.amount - firstCategory.amount);
}

export function createIncomeExpenseData(transactions) {
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amountValue, 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amountValue, 0);

  return [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];
}

export function createMonthlyTrendData(transactions) {
  const totalsByDate = transactions.reduce((totals, transaction) => {
    const currentTotal = totals.get(transaction.dateValue) ?? 0;
    const signedAmount =
      transaction.type === "income"
        ? transaction.amountValue
        : -transaction.amountValue;
    totals.set(transaction.dateValue, currentTotal + signedAmount);
    return totals;
  }, new Map());

  return Array.from(totalsByDate, ([date, balanceChange]) => ({
    date,
    balanceChange,
  })).toSorted(
    (firstEntry, secondEntry) => new Date(firstEntry.date) - new Date(secondEntry.date),
  );
}

export function createBudgetActualData(budgetCategories) {
  return budgetCategories.map((category) => ({
    category: category.name,
    limit: category.limit,
    spent: category.spent,
  }));
}
