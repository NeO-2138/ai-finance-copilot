import { lazy, Suspense } from "react";
import AiInsightPreview from "../components/insights/AiInsightPreview";
import AskBudgetBuddy from "../components/insights/AskBudgetBuddy";
import {
  budgetCategories as initialBudgetCategories,
  recentTransactions,
} from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { generateAiInsightSummary } from "../services/aiInsightsService";
import {
  askBudgetAssistant,
  isBudgetAssistantConfigured,
} from "../services/budgetAssistantService";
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

function InsightsPage({ authSession }) {
  const [transactions] = useLocalStorageState(
    "budget-buddy-transactions",
    recentTransactions,
  );
  const [budgetCategories] = useLocalStorageState(
    "budget-buddy-budget-categories",
    initialBudgetCategories,
  );

  const spendingByCategoryData = createSpendingByCategoryData(transactions);
  const incomeExpenseData = createIncomeExpenseData(transactions);
  const monthlyTrendData = createMonthlyTrendData(transactions);
  const budgetActualData = createBudgetActualData(budgetCategories);
  const insights = createFinancialInsights(transactions, budgetCategories);
  const canGenerateAiInsights =
    isSupabaseConfigured && Boolean(authSession?.user);
  const disabledReason = !isSupabaseConfigured
    ? "Connect Supabase first, then deploy the generate-insights Edge Function."
    : "Sign in to generate an AI summary for your saved budget data.";

  const canAskBudgetBuddy =
    isBudgetAssistantConfigured && Boolean(authSession?.session?.access_token);
  const askDisabledReason = !isBudgetAssistantConfigured
    ? "Set VITE_BACKEND_URL and deploy the backend to enable this."
    : "Sign in to ask Budget Buddy about your real transactions and budgets.";

  function handleGenerateAiSummary() {
    return generateAiInsightSummary({
      budgetCategories,
      ruleInsights: insights,
      transactions,
    });
  }

  function handleAskBudgetBuddy(question) {
    return askBudgetAssistant({
      accessToken: authSession?.session?.access_token,
      question,
    });
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-violet-400/10 px-4 py-2 text-sm font-medium text-violet-300">
          Charts and insights
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          See your money patterns clearly.
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">
          Budget Buddy uses normal code to calculate totals and charts. AI can
          explain patterns later, but it is not the source of truth for money.
        </p>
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
        <AiInsightPreview
          canGenerateAiInsights={canGenerateAiInsights}
          disabledReason={disabledReason}
          insights={insights}
          onGenerateAiSummary={handleGenerateAiSummary}
        />
        <AskBudgetBuddy
          canAsk={canAskBudgetBuddy}
          disabledReason={askDisabledReason}
          onAskQuestion={handleAskBudgetBuddy}
        />
      </div>
    </main>
  );
}

export default InsightsPage;
