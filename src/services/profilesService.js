import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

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
    throw new Error("Sign in before saving profile preferences to Supabase.");
  }

  return user;
}

export async function fetchSupabaseProfile() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      isConnected: false,
      profile: null,
    };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, preferred_currency")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return {
    isConnected: true,
    profile: data,
  };
}

export async function saveSupabaseProfile({ preferredCurrency }) {
  const user = await requireCurrentUser();

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      preferred_currency: preferredCurrency,
    })
    .select("id, full_name, preferred_currency")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
