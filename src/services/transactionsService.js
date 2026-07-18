import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

function formatDisplayDate(dateValue) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function formatDisplayAmount(type, amountValue) {
  const formattedAmount = Number(amountValue).toFixed(2);
  return type === "income" ? `+$${formattedAmount}` : `-$${formattedAmount}`;
}

function mapSupabaseTransaction(row) {
  const category = Array.isArray(row.categories)
    ? row.categories.at(0)
    : row.categories;
  const amountValue = Number(row.amount);

  return {
    id: row.id,
    type: row.type,
    name: row.description,
    category: category?.name ?? "Other",
    amountValue,
    amount: formatDisplayAmount(row.type, amountValue),
    date: formatDisplayDate(row.transaction_date),
    dateValue: row.transaction_date,
  };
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
    throw new Error("Sign in before saving transactions to Supabase.");
  }

  return user;
}

async function getOrCreateCategoryId({ name, type, userId }) {
  const { data: existingCategory, error: fetchError } = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .eq("type", type)
    .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  if (existingCategory) {
    return existingCategory.id;
  }

  const { data: newCategory, error: insertError } = await supabase
    .from("categories")
    .insert({
      user_id: userId,
      name,
      type,
    })
    .select("id")
    .single();

  if (insertError) {
    throw insertError;
  }

  return newCategory.id;
}

function createTransactionPayload({ categoryId, transaction, userId }) {
  return {
    user_id: userId,
    category_id: categoryId,
    type: transaction.type,
    amount: transaction.amountValue,
    description: transaction.name,
    transaction_date: transaction.dateValue,
  };
}

export async function fetchSupabaseTransactions() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      isConnected: false,
      transactions: [],
    };
  }

  const { data, error } = await supabase
    .from("transactions")
    .select("id, type, amount, description, transaction_date, categories(name)")
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false });

  if (error) {
    throw error;
  }

  return {
    isConnected: true,
    transactions: data.map(mapSupabaseTransaction),
  };
}

export async function createSupabaseTransaction(transaction) {
  const user = await requireCurrentUser();
  const categoryId = await getOrCreateCategoryId({
    name: transaction.category,
    type: transaction.type,
    userId: user.id,
  });

  const { data, error } = await supabase
    .from("transactions")
    .insert(createTransactionPayload({ categoryId, transaction, userId: user.id }))
    .select("id, type, amount, description, transaction_date, categories(name)")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseTransaction(data);
}

export async function updateSupabaseTransaction(transaction) {
  const user = await requireCurrentUser();
  const categoryId = await getOrCreateCategoryId({
    name: transaction.category,
    type: transaction.type,
    userId: user.id,
  });

  const { data, error } = await supabase
    .from("transactions")
    .update(createTransactionPayload({ categoryId, transaction, userId: user.id }))
    .eq("id", transaction.id)
    .eq("user_id", user.id)
    .select("id, type, amount, description, transaction_date, categories(name)")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseTransaction(data);
}

export async function deleteSupabaseTransaction(transactionId) {
  const user = await requireCurrentUser();

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}
