import { budgetCategories } from "../../data/dashboardData";
import BudgetProgress from "./BudgetProgress";

function BudgetProgressPanel() {
  return (
    <section
      id="budgets"
      className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6"
    >
      <h2 className="text-2xl font-bold">Budget progress</h2>
      <p className="mt-2 text-sm text-slate-400">
        Watch categories before they go over the limit.
      </p>
      <div className="mt-5 space-y-3">
        {budgetCategories.map((category) => (
          <BudgetProgress key={category.name} {...category} />
        ))}
      </div>
    </section>
  );
}

export default BudgetProgressPanel;
