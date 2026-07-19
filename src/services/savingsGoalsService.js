import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

function mapSupabaseSavingsGoal(row) {
  return {
    currentAmount: Number(row.current_amount),
    id: row.id,
    name: row.name,
    targetAmount: Number(row.target_amount),
    targetDate: row.target_date ?? "",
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
    throw new Error("Sign in before saving goals to Supabase.");
  }

  return user;
}

export async function fetchSupabaseSavingsGoals() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      isConnected: false,
      savingsGoals: [],
    };
  }

  const { data, error } = await supabase
    .from("savings_goals")
    .select("id, name, current_amount, target_amount, target_date")
    .eq("user_id", user.id)
    .order("target_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return {
    isConnected: true,
    savingsGoals: (data ?? []).map(mapSupabaseSavingsGoal),
  };
}

export async function createSupabaseSavingsGoal(goal) {
  const user = await requireCurrentUser();

  const { data, error } = await supabase
    .from("savings_goals")
    .insert({
      current_amount: goal.currentAmount,
      name: goal.name,
      target_amount: goal.targetAmount,
      target_date: goal.targetDate || null,
      user_id: user.id,
    })
    .select("id, name, current_amount, target_amount, target_date")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseSavingsGoal(data);
}

export async function updateSupabaseSavingsGoal(goal) {
  const user = await requireCurrentUser();

  const { data, error } = await supabase
    .from("savings_goals")
    .update({
      current_amount: goal.currentAmount,
      name: goal.name,
      target_amount: goal.targetAmount,
      target_date: goal.targetDate || null,
    })
    .eq("id", goal.id)
    .eq("user_id", user.id)
    .select("id, name, current_amount, target_amount, target_date")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseSavingsGoal(data);
}

export async function deleteSupabaseSavingsGoal(goalId) {
  const user = await requireCurrentUser();

  const { error } = await supabase
    .from("savings_goals")
    .delete()
    .eq("id", goalId)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}
