import { useEffect, useState } from "react";
import {
  budgetCategories as initialBudgetCategories,
  recentTransactions,
} from "../data/dashboardData";
import { fetchSupabaseBudgetCategories } from "../services/budgetsService";
import { fetchSupabaseTransactions } from "../services/transactionsService";
import useLocalStorageState from "./useLocalStorageState";

// Shared by DashboardPage and InsightsPage: both are read-only views of the
// same transactions + budget categories that TransactionsPage/BudgetsPage
// already sync to Supabase, so this loads live data when Supabase is
// configured and the user is signed in, falling back to browser storage
// otherwise (same pattern as TransactionsPage/BudgetsPage).
function useLiveFinanceData(userId) {
  const [transactions, setTransactions] = useLocalStorageState(
    "budget-buddy-transactions",
    recentTransactions,
  );
  const [budgetCategories, setBudgetCategories] = useLocalStorageState(
    "budget-buddy-budget-categories",
    initialBudgetCategories,
  );
  const [storageMode, setStorageMode] = useState("local");
  const [syncStatus, setSyncStatus] = useState(
    "Checking financial data storage...",
  );
  const [syncError, setSyncError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSupabaseData() {
      try {
        const [transactionsResult, budgetCategoriesResult] = await Promise.all([
          fetchSupabaseTransactions(),
          fetchSupabaseBudgetCategories(),
        ]);

        if (!isMounted) {
          return;
        }

        if (!transactionsResult.isConnected) {
          setStorageMode("local");
          setSyncStatus(
            "Using browser storage. Configure Supabase and sign in to see live data.",
          );
          return;
        }

        setTransactions(transactionsResult.transactions);
        setBudgetCategories(budgetCategoriesResult.budgetCategories);
        setStorageMode("supabase");
        setSyncStatus(
          "Connected to Supabase. Showing your live account data.",
        );
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStorageMode("local");
        setSyncError(error.message);
        setSyncStatus(
          "Supabase could not load data, so browser storage is still active.",
        );
      }
    }

    loadSupabaseData();

    return () => {
      isMounted = false;
    };
  }, [userId, setBudgetCategories, setTransactions]);

  return { budgetCategories, storageMode, syncError, syncStatus, transactions };
}

export default useLiveFinanceData;
