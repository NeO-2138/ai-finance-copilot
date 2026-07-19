import { useState } from "react";

const initialFormValues = {
  amount: "",
  billingCycle: "monthly",
  category: "",
  name: "",
  nextPaymentDate: "",
  reminderDaysBefore: "3",
};

function SubscriptionForm({ onAddSubscription }) {
  const [formValues, setFormValues] = useState(initialFormValues);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const amount = Number(formValues.amount);
    const reminderDaysBefore = Number(formValues.reminderDaysBefore);
    const trimmedName = formValues.name.trim();
    const trimmedCategory = formValues.category.trim();

    if (!trimmedName) {
      setError("Please enter the subscription name.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }

    if (!formValues.nextPaymentDate) {
      setError("Please choose the next payment date.");
      return;
    }

    if (!Number.isInteger(reminderDaysBefore) || reminderDaysBefore < 0) {
      setError("Reminder days must be 0 or higher.");
      return;
    }

    onAddSubscription({
      amount,
      billingCycle: formValues.billingCycle,
      category: trimmedCategory || "Subscription",
      id: crypto.randomUUID(),
      name: trimmedName,
      nextPaymentDate: formValues.nextPaymentDate,
      reminderDaysBefore,
      status: "active",
    });

    setFormValues(initialFormValues);
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Add subscription</h2>
        <p className="mt-2 text-sm text-slate-400">
          Add anything that renews on repeat, like streaming, music, cloud
          storage, apps, or memberships.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Name</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70"
            name="name"
            onChange={handleChange}
            placeholder="e.g. Netflix"
            type="text"
            value={formValues.name}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Amount</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70"
              min="0.01"
              name="amount"
              onChange={handleChange}
              placeholder="15.99"
              step="0.01"
              type="number"
              value={formValues.amount}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">Cycle</span>
            <select
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-fuchsia-300/70"
              name="billingCycle"
              onChange={handleChange}
              value={formValues.billingCycle}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Category</span>
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70"
            name="category"
            onChange={handleChange}
            placeholder="e.g. Entertainment"
            type="text"
            value={formValues.category}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Next payment
            </span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition focus:border-fuchsia-300/70"
              name="nextPaymentDate"
              onChange={handleChange}
              type="date"
              value={formValues.nextPaymentDate}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Remind days before
            </span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70"
              min="0"
              name="reminderDaysBefore"
              onChange={handleChange}
              step="1"
              type="number"
              value={formValues.reminderDaysBefore}
            />
          </label>
        </div>

        {error ? (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <button className="w-full rounded-full bg-fuchsia-300 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-fuchsia-950/30 transition hover:bg-fuchsia-200">
          Add subscription
        </button>
      </form>
    </section>
  );
}

export default SubscriptionForm;
