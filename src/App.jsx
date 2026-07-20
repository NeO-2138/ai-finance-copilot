import { useState } from "react";
import AppHeader from "./components/layout/AppHeader";
import useAuthSession from "./hooks/useAuthSession";
import AuthPage from "./pages/AuthPage";
import BudgetBuddyAiPage from "./pages/BudgetBuddyAiPage";
import BudgetsPage from "./pages/BudgetsPage";
import DashboardPage from "./pages/DashboardPage";
import InsightsPage from "./pages/InsightsPage";
import SavingsPage from "./pages/SavingsPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import TransactionsPage from "./pages/TransactionsPage";

const pageComponents = {
  dashboard: DashboardPage,
  transactions: TransactionsPage,
  budgets: BudgetsPage,
  savings: SavingsPage,
  subscriptions: SubscriptionsPage,
  insights: InsightsPage,
  budgetBuddyAi: BudgetBuddyAiPage,
  auth: AuthPage,
};

function getInitialPage() {
  if (typeof window === "undefined") {
    return "dashboard";
  }

  const pageFromUrl = new URLSearchParams(window.location.search).get("page");
  return pageComponents[pageFromUrl] ? pageFromUrl : "dashboard";
}

function App() {
  const [activePage, setActivePage] = useState(getInitialPage);
  const authSession = useAuthSession();
  const ActivePage = pageComponents[activePage] ?? DashboardPage;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.18),_transparent_30%)]" />

      <AppHeader
        activePage={activePage}
        isAuthLoading={authSession.isAuthLoading}
        onPageChange={setActivePage}
        onSignOut={authSession.signOut}
        user={authSession.user}
      />
      <ActivePage authSession={authSession} onPageChange={setActivePage} />
    </div>
  );
}

export default App;
