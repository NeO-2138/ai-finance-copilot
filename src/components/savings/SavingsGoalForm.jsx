import { useState } from "react";

const initialFormValues = {
  currentAmount: "",
  name: "",
  targetAmount: "",
  targetDate: "",
};

function createInitialFormValues(editingGoal) {
  if (!editingGoal) {
    return initialFormValues;
  }

  return {
    currentAmount: String(editingGoal.currentAmount),
    name: editingGoal.name,
    targetAmount: String(editingGoal.targetAmount),
    targetDate: editingGoal.targetDate,
  };
}

function SavingsGoalForm({
  editingGoal,
  isSaving = false,
  onCancelEdit,
  onSaveGoal,
}) {
  const [formValues, setFormValues] = useState(() =>
    createInitialFormValues(editingGoal),
  );
  const [error, setError] = useState("");
  const isEditing = Boolean(editingGoal);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = formValues.name.trim();
    const currentAmount = Number(formValues.currentAmount);
    const targetAmount = Number(formValues.targetAmount);

    if (!trimmedName) {
      setError("Please enter a savings goal name.");
      return;
    }

    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      setError("Current amount must be 0 or higher.");
      return;
    }

    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      setError("Target amount must be greater than 0.");
      return;
    }

    if (currentAmount > targetAmount) {
      setError("Current amount cannot be higher than the target.");
      return;
    }

    await onSaveGoal({
      currentAmount,
      id: editingGoal?.id ?? crypto.randomUUID(),
      name: trimmedName,
      targetAmount,
      targetDate: formValues.targetDate,
    });

    setFormValues(initialFormValues);
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">
          {isEditing ? "Edit savings goal" : "Add savings goal"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {isEditing
            ? "Update the saved amount, target, or date as life changes."
            : "Track progress toward emergency funds, tuition, trips, or big planned purchases."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Goal name</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/70"
            name="name"
            onChange={handleChange}
            placeholder="e.g. Emergency fund"
            type="text"
            value={formValues.name}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Saved now</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/70"
              min="0"
              name="currentAmount"
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={formValues.currentAmount}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">Target</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/70"
              min="0.01"
              name="targetAmount"
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={formValues.targetAmount}
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">
            Target date
          </span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-sky-300/70"
            name="targetDate"
            onChange={handleChange}
            type="date"
            value={formValues.targetDate}
          />
        </label>

        {error ? (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="flex-1 rounded-full bg-sky-300 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-sky-950/30 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
            disabled={isSaving}
          >
            {isSaving
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Add goal"}
          </button>
          {isEditing ? (
            <button
              className="rounded-full border border-white/10 px-6 py-3 font-bold text-slate-300 transition hover:border-sky-300/60 hover:text-white"
              disabled={isSaving}
              onClick={onCancelEdit}
              type="button"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}

export default SavingsGoalForm;
