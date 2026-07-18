import { useEffect, useState } from "react";
import useLocalStorageState from "../../hooks/useLocalStorageState";
import {
  fetchSupabaseProfile,
  saveSupabaseProfile,
} from "../../services/profilesService";

const currencies = ["USD", "SGD", "MYR", "EUR", "GBP", "AUD", "JPY"];

function ProfileCard({ isSupabaseConfigured, user }) {
  const [preferredCurrency, setPreferredCurrency] = useLocalStorageState(
    "budget-buddy-preferred-currency",
    "USD",
  );
  const [statusMessage, setStatusMessage] = useState(
    "Profile preference is stored in this browser.",
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isSupabaseMode = Boolean(isSupabaseConfigured && user);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!isSupabaseMode) {
        setStatusMessage(
          isSupabaseConfigured
            ? "Sign in to connect this profile to your Budget Buddy account."
            : "Supabase is not configured yet, so this preference is stored in this browser only.",
        );
        return;
      }

      try {
        const result = await fetchSupabaseProfile();

        if (!isMounted) {
          return;
        }

        if (result.profile?.preferred_currency) {
          setPreferredCurrency(result.profile.preferred_currency);
        }

        setStatusMessage(
          result.profile
            ? "Profile loaded from Supabase."
            : "No Supabase profile found yet. Save to create one.",
        );
        setError("");
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setError(loadError.message);
        setStatusMessage(
          "Could not load Supabase profile, so this browser value is still shown.",
        );
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [isSupabaseConfigured, isSupabaseMode, setPreferredCurrency]);

  async function handleSaveProfile() {
    setError("");

    if (!isSupabaseMode) {
      setStatusMessage("Saved in this browser.");
      return;
    }

    setIsSaving(true);

    try {
      await saveSupabaseProfile({ preferredCurrency });
      setStatusMessage("Profile preference saved to Supabase.");
    } catch (saveError) {
      setError(saveError.message);
      setStatusMessage("Could not save profile preference to Supabase.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-6">
        <p className="mb-4 inline-flex rounded-full bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-300">
          Profile
        </p>
        <h2 className="text-2xl font-bold">Your Budget Buddy profile</h2>
        <p className="mt-2 text-sm text-slate-400">
          Basic profile preferences for the current prototype.
        </p>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-900/70 p-4">
          <p className="text-sm text-slate-400">Email</p>
          <p className="mt-1 font-medium text-white">
            {user?.email ?? "Sign in to show your email"}
          </p>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">
            Preferred currency
          </span>
          <select
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-sky-300/70"
            onChange={(event) => setPreferredCurrency(event.target.value)}
            value={preferredCurrency}
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
          <p>{statusMessage}</p>
          {error ? (
            <p className="mt-2 text-rose-300">Profile issue: {error}</p>
          ) : null}
        </div>

        <button
          className="w-full rounded-full bg-sky-300 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-sky-950/30 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSaving}
          onClick={handleSaveProfile}
          type="button"
        >
          {isSaving ? "Saving..." : "Save profile preference"}
        </button>
      </div>
    </section>
  );
}

export default ProfileCard;
