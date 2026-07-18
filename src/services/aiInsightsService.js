import { supabase } from "../lib/supabaseClient";

function simplifyTransactions(transactions) {
  return transactions.slice(0, 50).map((transaction) => ({
    amount: transaction.amountValue,
    category: transaction.category,
    date: transaction.dateValue,
    description: transaction.name,
    type: transaction.type,
  }));
}

function simplifyBudgetCategories(budgetCategories) {
  return budgetCategories.map((category) => ({
    limit: category.limit,
    name: category.name,
    spent: category.spent,
  }));
}

export async function generateAiInsightSummary({
  budgetCategories,
  ruleInsights,
  transactions,
}) {
  if (!supabase) {
    throw new Error("Supabase is not configured yet.");
  }

  const { data, error } = await supabase.functions.invoke("generate-insights", {
    body: {
      budgetCategories: simplifyBudgetCategories(budgetCategories),
      ruleInsights,
      transactions: simplifyTransactions(transactions),
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data?.summary ?? "";
}
