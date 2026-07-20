import { useEffect, useState } from "react";
import ProtectedFeaturePrompt from "../components/auth/ProtectedFeaturePrompt";
import TransactionCsvImport from "../components/transactions/TransactionCsvImport";
import TransactionFilters from "../components/transactions/TransactionFilters";
import TransactionForm from "../components/transactions/TransactionForm";
import RecentTransactions from "../components/transactions/RecentTransactions";
import { recentTransactions } from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import {
  createSupabaseTransaction,
  deleteSupabaseTransaction,
  fetchSupabaseTransactions,
  updateSupabaseTransaction,
} from "../services/transactionsService";

function TransactionsPage({ authSession, onPageChange }) {
  const requiresSignIn =
    authSession?.isSupabaseConfigured &&
    !authSession.isAuthLoading &&
    !authSession.user;
  const [transactions, setTransactions] = useLocalStorageState(
    "budget-buddy-transactions",
    recentTransactions,
  );
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [storageMode, setStorageMode] = useState("local");
  const [syncStatus, setSyncStatus] = useState("Checking transaction storage...");
  const [syncError, setSyncError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState("newest");

  const categoryOptions = Array.from(
    new Set(transactions.map((transaction) => transaction.category)),
  ).sort();

  const uncategorizedCount = transactions.filter(
    (transaction) => transaction.category === "Uncategorized",
  ).length;

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredTransactions = transactions
    .filter((transaction) => {
      const matchesSearch =
        !normalizedSearchTerm ||
        transaction.name.toLowerCase().includes(normalizedSearchTerm) ||
        transaction.category.toLowerCase().includes(normalizedSearchTerm);
      const matchesType =
        typeFilter === "all" || transaction.type === typeFilter;
      const matchesCategory =
        categoryFilter === "all" || transaction.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    })
    .toSorted((firstTransaction, secondTransaction) => {
      if (sortOption === "oldest") {
        return (
          new Date(firstTransaction.dateValue) -
          new Date(secondTransaction.dateValue)
        );
      }

      if (sortOption === "highest") {
        return secondTransaction.amountValue - firstTransaction.amountValue;
      }

      if (sortOption === "lowest") {
        return firstTransaction.amountValue - secondTransaction.amountValue;
      }

      if (sortOption === "description") {
        return firstTransaction.name.localeCompare(secondTransaction.name);
      }

      return (
        new Date(secondTransaction.dateValue) -
        new Date(firstTransaction.dateValue)
      );
    });

  useEffect(() => {
    let isMounted = true;

    async function loadSupabaseTransactions() {
      try {
        const result = await fetchSupabaseTransactions();

        if (!isMounted) {
          return;
        }

        if (!result.isConnected) {
          setStorageMode("local");
          setSyncStatus(
            "Using browser storage. Configure Supabase and sign in to sync transactions.",
          );
          return;
        }

        setTransactions(result.transactions);
        setStorageMode("supabase");
        setSyncStatus(
          "Connected to Supabase. Transactions are saved to your account.",
        );
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStorageMode("local");
        setSyncError(error.message);
        setSyncStatus(
          "Supabase could not load transactions, so browser storage is still active.",
        );
      }
    }

    loadSupabaseTransactions();

    return () => {
      isMounted = false;
    };
  }, [setTransactions]);

  async function handleSaveTransaction(transaction) {
    setSyncError("");

    if (storageMode === "supabase") {
      try {
        const savedTransaction = editingTransaction
          ? await updateSupabaseTransaction(transaction)
          : await createSupabaseTransaction(transaction);

        if (editingTransaction) {
          setTransactions((currentTransactions) =>
            currentTransactions.map((currentTransaction) =>
              currentTransaction.id === savedTransaction.id
                ? savedTransaction
                : currentTransaction,
            ),
          );
          setEditingTransaction(null);
          return;
        }

        setTransactions((currentTransactions) => [
          savedTransaction,
          ...currentTransactions,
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

    if (editingTransaction) {
      setTransactions((currentTransactions) =>
        currentTransactions.map((currentTransaction) =>
          currentTransaction.id === transaction.id
            ? transaction
            : currentTransaction,
        ),
      );
      setEditingTransaction(null);
      return;
    }

    setTransactions((currentTransactions) => [transaction, ...currentTransactions]);
  }

  async function handleImportTransactions(importedTransactions) {
    setSyncError("");

    if (storageMode === "supabase") {
      const savedTransactions = [];
      const failedImports = [];

      for (const transaction of importedTransactions) {
        try {
          const savedTransaction = await createSupabaseTransaction(transaction);
          savedTransactions.push(savedTransaction);
        } catch (error) {
          failedImports.push(`${transaction.name}: ${error.message}`);
        }
      }

      if (savedTransactions.length > 0) {
        setTransactions((currentTransactions) => [
          ...savedTransactions,
          ...currentTransactions,
        ]);
      }

      if (failedImports.length > 0) {
        setSyncError(
          `Some CSV rows could not sync: ${failedImports.slice(0, 3).join("; ")}`,
        );
      }

      return;
    }

    setTransactions((currentTransactions) => [
      ...importedTransactions,
      ...currentTransactions,
    ]);
  }

  async function handleDeleteTransaction(transactionId) {
    const transaction = transactions.find(
      (currentTransaction) => currentTransaction.id === transactionId,
    );

    if (!transaction) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${transaction.name}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setSyncError("");

    if (storageMode === "supabase") {
      try {
        await deleteSupabaseTransaction(transactionId);
      } catch (error) {
        setSyncError(error.message);
        return;
      }
    }

    setTransactions((currentTransactions) =>
      currentTransactions.filter(
        (currentTransaction) => currentTransaction.id !== transactionId,
      ),
    );

    if (editingTransaction?.id === transactionId) {
      setEditingTransaction(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-300">
          Transactions
        </p>
        <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
          Track every income and expense in one place.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">
          Add, edit, delete, search, filter, and sort transactions. Supabase
          sync turns on automatically after configuration and sign-in.
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
          <p>{syncStatus}</p>
          {syncError ? (
            <p className="mt-2 text-rose-300">Sync issue: {syncError}</p>
          ) : null}
        </div>
      </section>

      {requiresSignIn ? (
        <ProtectedFeaturePrompt
          featureName="transactions"
          onGoToAccount={() => onPageChange("auth")}
        />
      ) : (
        <>
          {uncategorizedCount > 0 && categoryFilter !== "Uncategorized" ? (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-semibold">
                  {uncategorizedCount} transaction
                  {uncategorizedCount === 1 ? "" : "s"}
                </span>{" "}
                imported without a category (likely from a bank CSV import).
              </p>
              <button
                className="shrink-0 rounded-full border border-amber-300/40 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/20"
                onClick={() => setCategoryFilter("Uncategorized")}
                type="button"
              >
                Review them
              </button>
            </div>
          ) : null}

          <TransactionFilters
            categoryFilter={categoryFilter}
            categoryOptions={categoryOptions}
            onCategoryFilterChange={setCategoryFilter}
            onSearchChange={setSearchTerm}
            onSortChange={setSortOption}
            onTypeFilterChange={setTypeFilter}
            resultCount={filteredTransactions.length}
            searchTerm={searchTerm}
            sortOption={sortOption}
            totalCount={transactions.length}
            typeFilter={typeFilter}
          />

          <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-6">
              <TransactionForm
                editingTransaction={editingTransaction}
                key={editingTransaction?.id ?? "new-transaction"}
                onCancelEdit={() => setEditingTransaction(null)}
                onSaveTransaction={handleSaveTransaction}
              />
              <TransactionCsvImport
                onImportTransactions={handleImportTransactions}
              />
            </div>
            <RecentTransactions
              description={
                storageMode === "supabase"
                  ? "Transactions are saved to Supabase for your signed-in account."
                  : "Transactions are saved in this browser until Supabase is connected."
              }
              onDeleteTransaction={handleDeleteTransaction}
              onEditTransaction={setEditingTransaction}
              transactions={filteredTransactions}
            />
          </div>
        </>
      )}
    </main>
  );
}

export default TransactionsPage;
