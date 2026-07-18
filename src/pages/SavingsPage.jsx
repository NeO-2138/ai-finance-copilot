import SavingsGoalForm from "../components/savings/SavingsGoalForm";
import SavingsGoalList from "../components/savings/SavingsGoalList";
import { savingsGoals as initialSavingsGoals } from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import { formatCurrency } from "../utils/financeCalculations";
import { calculateTotalSavingsProgress } from "../utils/savingsGoals";

function SavingsPage() {
  const [savingsGoals, setSavingsGoals] = useLocalStorageState(
    "budget-buddy-savings-goals",
    initialSavingsGoals,
  );
  const totalProgress = calculateTotalSavingsProgress(savingsGoals);

  function handleAddGoal(goal) {
    setSavingsGoals((currentGoals) => [goal, ...currentGoals]);
  }

  function handleDeleteGoal(goalId) {
    const goal = savingsGoals.find((currentGoal) => currentGoal.id === goalId);

    if (!goal) {
      return;
    }

    const confirmed = window.confirm(`Delete the "${goal.name}" savings goal?`);

    if (!confirmed) {
      return;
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
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <SavingsGoalForm onAddGoal={handleAddGoal} />
        <SavingsGoalList
          goals={savingsGoals}
          onDeleteGoal={handleDeleteGoal}
        />
      </div>
    </main>
  );
}

export default SavingsPage;
