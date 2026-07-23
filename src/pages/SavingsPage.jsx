import { useEffect, useState } from "react";
import ProtectedFeaturePrompt from "../components/auth/ProtectedFeaturePrompt";
import SavingsGoalForm from "../components/savings/SavingsGoalForm";
import SavingsGoalList from "../components/savings/SavingsGoalList";
import { savingsGoals as initialSavingsGoals } from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import {
  createSupabaseSavingsGoal,
  deleteSupabaseSavingsGoal,
  fetchSupabaseSavingsGoals,
} from "../services/savingsGoalsService";
import { formatCurrency } from "../utils/financeCalculations";
import { calculateTotalSavingsProgress } from "../utils/savingsGoals";

function SavingsPage({ authSession, onPageChange }) {
  const requiresSignIn =
    authSession?.isSupabaseConfigured &&
    !authSession.isAuthLoading &&
    !authSession.user;
  const [savingsGoals, setSavingsGoals] = useLocalStorageState(
    "budget-buddy-savings-goals",
    initialSavingsGoals,
  );
  const [storageMode, setStorageMode] = useState("local");
  const [syncStatus, setSyncStatus] = useState("Checking savings storage...");
  const [syncError, setSyncError] = useState("");
  const totalProgress = calculateTotalSavingsProgress(savingsGoals);

  useEffect(() => {
    let isMounted = true;

    async function loadSupabaseSavingsGoals() {
      try {
        const result = await fetchSupabaseSavingsGoals();

        if (!isMounted) {
          return;
        }

        if (!result.isConnected) {
          setStorageMode("local");
          setSyncStatus(
            "Using browser storage. Configure Supabase and sign in to sync savings goals.",
          );
          return;
        }

        setSavingsGoals(result.savingsGoals);
        setStorageMode("supabase");
        setSyncStatus(
          "Connected to Supabase. Savings goals are saved to your account.",
        );
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStorageMode("local");
        setSyncError(error.message);
        setSyncStatus(
          "Supabase could not load savings goals, so browser storage is still active.",
        );
      }
    }

    loadSupabaseSavingsGoals();

    return () => {
      isMounted = false;
    };
  }, [setSavingsGoals]);

  async function handleAddGoal(goal) {
    setSyncError("");

    if (storageMode === "supabase") {
      try {
        const savedGoal = await createSupabaseSavingsGoal(goal);
        setSavingsGoals((currentGoals) => [savedGoal, ...currentGoals]);
        return;
      } catch (error) {
        setSyncError(error.message);
        setStorageMode("local");
        setSyncStatus(
          "Supabase save failed, so this browser switched back to local storage.",
        );
      }
    }

    setSavingsGoals((currentGoals) => [goal, ...currentGoals]);
  }

  async function handleDeleteGoal(goalId) {
    const goal = savingsGoals.find((currentGoal) => currentGoal.id === goalId);

    if (!goal) {
      return;
    }

    const confirmed = window.confirm(`Delete the "${goal.name}" savings goal?`);

    if (!confirmed) {
      return;
    }

    setSyncError("");

    if (storageMode === "supabase") {
      try {
        await deleteSupabaseSavingsGoal(goalId);
      } catch (error) {
        setSyncError(error.message);
        return;
      }
    }

    setSavingsGoals((currentGoals) =>
      currentGoals.filter((currentGoal) => currentGoal.id !== goalId),
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-300">
          Savings
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Turn leftover money into real goals.
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">
          Track what you are saving for, how close you are, and how much is left
          to reach each target.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Saved so far</p>
            <p className="mt-2 text-2xl font-black">
              {formatCurrency(totalProgress.currentAmount)}
            </p>
          </div>
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Goal total</p>
            <p className="mt-2 text-2xl font-black">
              {formatCurrency(totalProgress.targetAmount)}
            </p>
          </div>
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Overall progress</p>
            <p className="mt-2 text-2xl font-black">{totalProgress.progress}%</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
          <p>{syncStatus}</p>
          {syncError ? (
            <p className="mt-2 text-rose-300">Sync issue: {syncError}</p>
          ) : null}
        </div>
      </section>

      {requiresSignIn ? (
        <div className="mt-6">
          <ProtectedFeaturePrompt
            featureName="savings goals"
            onGoToAccount={() => onPageChange("auth")}
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <SavingsGoalForm onAddGoal={handleAddGoal} />
          <SavingsGoalList
            goals={savingsGoals}
            onDeleteGoal={handleDeleteGoal}
          />
        </div>
      )}
    </main>
  );
}

export default SavingsPage;
