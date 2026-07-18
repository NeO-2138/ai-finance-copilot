import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

function getCurrentMonthStart() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

async function getCurrentUser() {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Sign in before saving budgets to Supabase.");
  }

  return user;
}

async function getOrCreateCurrentBudget(userId) {
  const month = getCurrentMonthStart();

  const { data: existingBudget, error: fetchError } = await supabase
    .from("budgets")
    .select("id, month")
    .eq("user_id", userId)
    .eq("month", month)
    .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  if (existingBudget) {
    return existingBudget;
  }

  const { data: newBudget, error: insertError } = await supabase
    .from("budgets")
    .insert({
      user_id: userId,
      month,
      name: "Monthly budget",
    })
    .select("id, month")
    .single();

  if (insertError) {
    throw insertError;
  }

  return newBudget;
}

function getNextMonthStart(monthStart) {
  const date = new Date(`${monthStart}T00:00:00`);
  date.setMonth(date.getMonth() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
}

function getCategoryName(row) {
  const category = Array.isArray(row.categories)
    ? row.categories.at(0)
    : row.categories;

  return category?.name ?? "Other";
}

function calculateSpentByCategory(transactions) {
  return transactions.reduce((totals, transaction) => {
    const categoryName = getCategoryName(transaction);
    const currentTotal = totals.get(categoryName) ?? 0;
    totals.set(categoryName, currentTotal + Number(transaction.amount));
    return totals;
  }, new Map());
}

export async function fetchSupabaseBudgetCategories() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      budgetCategories: [],
      isConnected: false,
    };
  }

  const budget = await getOrCreateCurrentBudget(user.id);
  const nextMonthStart = getNextMonthStart(budget.month);

  const [{ data: budgetCategories, error: budgetCategoriesError }, { data: transactions, error: transactionsError }] =
    await Promise.all([
      supabase
        .from("budget_categories")
        .select("id, category_name, spending_limit")
        .eq("user_id", user.id)
        .eq("budget_id", budget.id)
        .order("category_name", { ascending: true }),
      supabase
        .from("transactions")
        .select("amount, transaction_date, categories(name)")
        .eq("user_id", user.id)
        .eq("type", "expense")
        .gte("transaction_date", budget.month)
        .lt("transaction_date", nextMonthStart),
    ]);

  if (budgetCategoriesError) {
    throw budgetCategoriesError;
  }

  if (transactionsError) {
    throw transactionsError;
  }

  const spentByCategory = calculateSpentByCategory(transactions ?? []);

  return {
    isConnected: true,
    budgetCategories: (budgetCategories ?? []).map((category) => ({
      id: category.id,
      name: category.category_name,
      limit: Number(category.spending_limit),
      spent: spentByCategory.get(category.category_name) ?? 0,
    })),
  };
}

export async function createSupabaseBudgetCategory(category) {
  const user = await requireCurrentUser();
  const budget = await getOrCreateCurrentBudget(user.id);

  const { data, error } = await supabase
    .from("budget_categories")
    .insert({
      budget_id: budget.id,
      user_id: user.id,
      category_name: category.name,
      spending_limit: category.limit,
    })
    .select("id, category_name, spending_limit")
    .single();

  if (error) {
    throw error;
  }

  return {
    id: data.id,
    name: data.category_name,
    limit: Number(data.spending_limit),
    spent: 0,
  };
}

export async function deleteSupabaseBudgetCategory(categoryId) {
  const user = await requireCurrentUser();

  const { error } = await supabase
    .from("budget_categories")
    .delete()
    .eq("id", categoryId)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}
