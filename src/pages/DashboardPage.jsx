import BudgetProgressPanel from "../components/budgets/BudgetProgressPanel";
import DashboardHero from "../components/dashboard/DashboardHero";
import SummaryGrid from "../components/dashboard/SummaryGrid";
import AiInsightPreview from "../components/insights/AiInsightPreview";
import RecentTransactions from "../components/transactions/RecentTransactions";
import {
  budgetCategories as initialBudgetCategories,
  recentTransactions,
} from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import { createSummaryCards } from "../utils/financeCalculations";
import { createFinancialInsights } from "../utils/insightRules";

function DashboardPage({ onPageChange }) {
  const [transactions] = useLocalStorageState(
    "budget-buddy-transactions",
    recentTransactions,
  );
  const [budgetCategories] = useLocalStorageState(
    "budget-buddy-budget-categories",
    initialBudgetCategories,
  );
  const summaryCards = createSummaryCards(transactions);
  const insights = createFinancialInsights(transactions, budgetCategories);

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-10 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
      <section className="space-y-6">
        <DashboardHero onAddTransaction={() => onPageChange?.("transactions")} />
        <SummaryGrid summaryCards={summaryCards} />
        <RecentTransactions
          description="Your latest saved local transactions."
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
