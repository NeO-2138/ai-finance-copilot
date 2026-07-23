import BudgetProgressPanel from "../components/budgets/BudgetProgressPanel";
import DashboardHero from "../components/dashboard/DashboardHero";
import SummaryGrid from "../components/dashboard/SummaryGrid";
import AiInsightPreview from "../components/insights/AiInsightPreview";
import RecentTransactions from "../components/transactions/RecentTransactions";
import useLiveFinanceData from "../hooks/useLiveFinanceData";
import { createSummaryCards } from "../utils/financeCalculations";
import { createFinancialInsights } from "../utils/insightRules";

function DashboardPage({ authSession, onPageChange }) {
  const { budgetCategories, storageMode, syncError, syncStatus, transactions } =
    useLiveFinanceData(authSession?.user?.id);
  const summaryCards = createSummaryCards(transactions);
  const insights = createFinancialInsights(transactions, budgetCategories);

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-10 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
      <section className="space-y-6">
        <DashboardHero onAddTransaction={() => onPageChange?.("transactions")} />
        {syncError ? (
          <p className="rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            Sync issue: {syncError}
          </p>
        ) : null}
        <SummaryGrid summaryCards={summaryCards} />
        <RecentTransactions
          description={
            storageMode === "supabase"
              ? "Your latest transactions, synced from Supabase."
              : syncStatus
          }
          transactions={transactions.slice(0, 5)}
        />
      </section>

      <aside className="space-y-6">
        <BudgetProgressPanel budgetCategories={budgetCategories} />
        <AiInsightPreview insights={insights} layout="compact" />
      </aside>
    </main>
  );
}

export default DashboardPage;
