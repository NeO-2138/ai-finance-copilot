import { useEffect, useState } from "react";
import ProtectedFeaturePrompt from "../components/auth/ProtectedFeaturePrompt";
import BudgetCategoryForm from "../components/budgets/BudgetCategoryForm";
import BudgetProgressPanel from "../components/budgets/BudgetProgressPanel";
import { budgetCategories as initialBudgetCategories } from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import {
  createSupabaseBudgetCategory,
  deleteSupabaseBudgetCategory,
  fetchSupabaseBudgetCategories,
} from "../services/budgetsService";

function BudgetsPage({ authSession, onPageChange }) {
  const requiresSignIn =
    authSession?.isSupabaseConfigured &&
    !authSession.isAuthLoading &&
    !authSession.user;
  const [budgetCategories, setBudgetCategories] = useLocalStorageState(
    "budget-buddy-budget-categories",
    initialBudgetCategories,
  );
  const [storageMode, setStorageMode] = useState("local");
  const [syncStatus, setSyncStatus] = useState("Checking budget storage...");
  const [syncError, setSyncError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSupabaseBudgetCategories() {
      try {
        const result = await fetchSupabaseBudgetCategories();

        if (!isMounted) {
          return;
        }

        if (!result.isConnected) {
          setStorageMode("local");
          setSyncStatus(
            "Using browser storage. Configure Supabase and sign in to sync budgets.",
          );
          return;
        }

        setBudgetCategories(result.budgetCategories);
        setStorageMode("supabase");
        setSyncStatus(
          "Connected to Supabase. Budget limits are saved to your account.",
        );
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStorageMode("local");
        setSyncError(error.message);
        setSyncStatus(
          "Supabase could not load budgets, so browser storage is still active.",
        );
      }
    }

    loadSupabaseBudgetCategories();

    return () => {
      isMounted = false;
    };
  }, [setBudgetCategories]);

  async function handleAddCategory(category) {
    setSyncError("");

    if (storageMode === "supabase") {
      try {
        const savedCategory = await createSupabaseBudgetCategory(category);
        setBudgetCategories((currentCategories) => [
          savedCategory,
          ...currentCategories,
        ]);
        return;
      } catch (error) {
        setSyncError(error.message);
        setStorageMode("local");
        setSyncStatus(
          "Supabase save failed, so this browser switched back to local storage.",
        );
      }
    }

    setBudgetCategories((currentCategories) => [category, ...currentCategories]);
  }

  async function handleDeleteCategory(categoryId) {
    const category = budgetCategories.find(
      (currentCategory) => currentCategory.id === categoryId,
    );

    if (!category) {
      return;
    }

    const confirmed = window.confirm(
      `Delete the "${category.name}" budget category?`,
    );

    if (!confirmed) {
      return;
    }

    setSyncError("");

    if (storageMode === "supabase") {
      try {
        await deleteSupabaseBudgetCategory(categoryId);
      } catch (error) {
        setSyncError(error.message);
        return;
      }
    }

    setBudgetCategories((currentCategories) =>
      currentCategories.filter(
        (currentCategory) => currentCategory.id !== categoryId,
      ),
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-300">
          Budgets
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Build monthly limits that are easy to follow.
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">
          Budget Buddy will help users set category limits, compare actual
          spending against planned spending, and spot over-budget categories.
        </p>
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
            featureName="budgets"
            onGoToAccount={() => onPageChange("auth")}
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <BudgetCategoryForm
            isSupabaseMode={storageMode === "supabase"}
            onAddCategory={handleAddCategory}
          />
          <BudgetProgressPanel
            budgetCategories={budgetCategories}
            onDeleteCategory={handleDeleteCategory}
          />
        </div>
      )}
    </main>
  );
}

export default BudgetsPage;
