import BudgetProgressPanel from "./components/budgets/BudgetProgressPanel";
import DashboardHero from "./components/dashboard/DashboardHero";
import SummaryGrid from "./components/dashboard/SummaryGrid";
import AiInsightPreview from "./components/insights/AiInsightPreview";
import AppHeader from "./components/layout/AppHeader";
import RecentTransactions from "./components/transactions/RecentTransactions";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.18),_transparent_30%)]" />

      <AppHeader />

      <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-10 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
        <section className="space-y-6">
          <DashboardHero />
          <SummaryGrid />
          <RecentTransactions />
        </section>

        <aside className="space-y-6">
          <BudgetProgressPanel />
          <AiInsightPreview />
        </aside>
      </main>
    </div>
  );
}

export default App;
