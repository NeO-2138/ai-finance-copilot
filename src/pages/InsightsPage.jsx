import { lazy, Suspense } from "react";
import AiInsightPreview from "../components/insights/AiInsightPreview";
import useLiveFinanceData from "../hooks/useLiveFinanceData";
import {
  createBudgetActualData,
  createIncomeExpenseData,
  createMonthlyTrendData,
  createSpendingByCategoryData,
} from "../utils/chartData";
import { createFinancialInsights } from "../utils/insightRules";

const BudgetActualChart = lazy(
  () => import("../components/charts/BudgetActualChart"),
);
const IncomeExpenseChart = lazy(
  () => import("../components/charts/IncomeExpenseChart"),
);
const MonthlyTrendChart = lazy(
  () => import("../components/charts/MonthlyTrendChart"),
);
const SpendingByCategoryChart = lazy(
  () => import("../components/charts/SpendingByCategoryChart"),
);

function ChartSkeleton() {
  return (
    <div className="min-h-[22rem] rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="h-4 w-32 rounded-full bg-white/10" />
      <div className="mt-4 h-7 w-52 rounded-full bg-white/10" />
      <div className="mt-8 h-48 rounded-3xl bg-white/5" />
    </div>
  );
}

function InsightsPage({ authSession, onPageChange }) {
  const { budgetCategories, syncError, syncStatus, transactions } =
    useLiveFinanceData(authSession?.user?.id);

  const spendingByCategoryData = createSpendingByCategoryData(transactions);
  const incomeExpenseData = createIncomeExpenseData(transactions);
  const monthlyTrendData = createMonthlyTrendData(transactions);
  const budgetActualData = createBudgetActualData(budgetCategories);
  const insights = createFinancialInsights(transactions, budgetCategories);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-violet-400/10 px-4 py-2 text-sm font-medium text-violet-300">
              Charts and insights
            </p>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              See your money patterns clearly.
            </h1>
            <p className="mt-4 text-lg leading-8 text-slate-300">
              Budget Buddy uses normal code to calculate totals and charts. AI
              can explain patterns later, but it is not the source of truth
              for money.
            </p>
          </div>
          <button
            className="shrink-0 rounded-full bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200"
            onClick={() => onPageChange?.("budgetBuddyAi")}
            type="button"
          >
            Chat with BudgetBuddyAI
          </button>
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
          <p>{syncStatus}</p>
          {syncError ? (
            <p className="mt-2 text-rose-300">Sync issue: {syncError}</p>
          ) : null}
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        }
      >
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <SpendingByCategoryChart data={spendingByCategoryData} />
          <IncomeExpenseChart data={incomeExpenseData} />
          <MonthlyTrendChart data={monthlyTrendData} />
          <BudgetActualChart data={budgetActualData} />
        </div>
      </Suspense>

      <div className="mt-6">
        <AiInsightPreview insights={insights} />
      </div>
    </main>
  );
}

export default InsightsPage;
