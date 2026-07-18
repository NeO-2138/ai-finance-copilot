export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 2,
    style: "currency",
  }).format(amount);
}

export function calculateTransactionSummary(transactions) {
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amountValue, 0);

  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amountValue, 0);

  const remaining = income - expenses;
  const estimatedSavings = Math.max(remaining, 0);

  return {
    expenses,
    income,
    remaining,
    estimatedSavings,
  };
}

export function createSummaryCards(transactions) {
  const { expenses, income, remaining, estimatedSavings } =
    calculateTransactionSummary(transactions);

  return [
    {
      label: "Monthly income",
      value: formatCurrency(income),
      detail: `${transactions.filter((item) => item.type === "income").length} income entries`,
      tone: "emerald",
    },
    {
      label: "Monthly expenses",
      value: formatCurrency(expenses),
      detail: `${transactions.filter((item) => item.type === "expense").length} expense entries`,
      tone: "sky",
    },
    {
      label: "Remaining budget",
      value: formatCurrency(remaining),
      detail: remaining >= 0 ? "Still within your income" : "Spending is above income",
      tone: "amber",
    },
    {
      label: "Estimated savings",
      value: formatCurrency(estimatedSavings),
      detail: estimatedSavings > 0 ? "Based on current transactions" : "No savings projected yet",
      tone: "violet",
    },
  ];
}
