import { formatCurrency } from "../../utils/financeCalculations";
import {
  getSubscriptionReminderText,
  isSubscriptionReminderDue,
} from "../../utils/subscriptions";

function SubscriptionList({
  onCancelSubscription,
  onKeepSubscription,
  onDeleteSubscription,
  subscriptions,
}) {
  if (subscriptions.length === 0) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
        <h2 className="text-2xl font-bold">No subscriptions yet</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Add your first subscription to see renewal reminders here.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Your subscriptions</h2>
        <p className="mt-2 text-sm text-slate-400">
          Review what is renewing soon and decide if each one is still worth it.
        </p>
      </div>

      <div className="space-y-4">
        {subscriptions.map((subscription) => {
          const isDue = isSubscriptionReminderDue(subscription);
          const isCanceled = subscription.status === "canceled";

          return (
            <article
              className={`rounded-3xl border p-5 ${
                isDue
                  ? "border-fuchsia-300/40 bg-fuchsia-400/10"
                  : "border-white/10 bg-slate-900/60"
              }`}
              key={subscription.id}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-bold">{subscription.name}</h3>
                    {isCanceled ? (
                      <span className="rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-300">
                        Canceled
                      </span>
                    ) : null}
                    {isDue && !isCanceled ? (
                      <span className="rounded-full bg-fuchsia-300 px-3 py-1 text-xs font-bold text-slate-950">
                        Reminder due
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-400">
                    {subscription.category} · {subscription.billingCycle}
                  </p>
                </div>

                <p className="text-2xl font-black">
                  {formatCurrency(subscription.amount)}
                </p>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Next payment</span>
                  <span className="font-bold text-white">
                    {subscription.nextPaymentDate}
                  </span>
                </p>
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Reminder</span>
                  <span className="font-bold text-white">
                    {subscription.reminderDaysBefore} days before
                  </span>
                </p>
                <p className="rounded-2xl bg-white/5 p-3">
                  <span className="block text-slate-400">Status</span>
                  <span className="font-bold text-white">
                    {getSubscriptionReminderText(subscription)}
                  </span>
                </p>
              </div>

              {isDue && !isCanceled ? (
                <div className="mt-4 rounded-2xl border border-fuchsia-300/20 bg-slate-950/40 p-4">
                  <p className="text-sm leading-6 text-slate-200">
                    Do you want to continue this subscription before the next
                    payment?
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-200"
                      onClick={() => onKeepSubscription(subscription.id)}
                      type="button"
                    >
                      Keep it
                    </button>
                    <button
                      className="rounded-full bg-rose-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-rose-200"
                      onClick={() => onCancelSubscription(subscription.id)}
                      type="button"
                    >
                      Mark canceled
                    </button>
                  </div>
                </div>
              ) : null}

              <button
                className="mt-4 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-rose-300/50 hover:text-rose-200"
                onClick={() => onDeleteSubscription(subscription.id)}
                type="button"
              >
                Delete
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default SubscriptionList;
