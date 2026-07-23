import { useEffect, useMemo, useState } from "react";
import SubscriptionForm from "../components/subscriptions/SubscriptionForm";
import SubscriptionList from "../components/subscriptions/SubscriptionList";
import { subscriptions as initialSubscriptions } from "../data/dashboardData";
import useLocalStorageState from "../hooks/useLocalStorageState";
import { formatCurrency } from "../utils/financeCalculations";
import {
  calculateMonthlySubscriptionCost,
  getDueSubscriptionReminders,
} from "../utils/subscriptions";

function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useLocalStorageState(
    "budget-buddy-subscriptions",
    initialSubscriptions,
  );
  const [notificationStatus, setNotificationStatus] = useState(
    "Browser reminders are optional.",
  );
  const dueReminders = useMemo(
    () => getDueSubscriptionReminders(subscriptions),
    [subscriptions],
  );
  const monthlyCost = calculateMonthlySubscriptionCost(subscriptions);
  const activeCount = subscriptions.filter(
    (subscription) => subscription.status !== "canceled",
  ).length;

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const sentReminderKey = "budget-buddy-sent-subscription-reminders";
    const sentReminders = JSON.parse(
      window.localStorage.getItem(sentReminderKey) ?? "{}",
    );

    dueReminders.forEach((subscription) => {
      const reminderId = `${subscription.id}-${subscription.nextPaymentDate}-${today}`;

      if (sentReminders[reminderId]) {
        return;
      }

      new Notification("Budget Buddy subscription reminder", {
        body: `${subscription.name} renews on ${subscription.nextPaymentDate}. Do you want to continue it?`,
      });
      sentReminders[reminderId] = true;
    });

    window.localStorage.setItem(sentReminderKey, JSON.stringify(sentReminders));
  }, [dueReminders]);

  async function handleEnableNotifications() {
    if (!("Notification" in window)) {
      setNotificationStatus("This browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setNotificationStatus("Browser reminders are on while the app is open.");
      return;
    }

    setNotificationStatus("Notifications are not enabled in this browser.");
  }

  function handleAddSubscription(subscription) {
    setSubscriptions((currentSubscriptions) => [
      subscription,
      ...currentSubscriptions,
    ]);
  }

  function handleKeepSubscription(subscriptionId) {
    setSubscriptions((currentSubscriptions) =>
      currentSubscriptions.map((subscription) =>
        subscription.id === subscriptionId
          ? { ...subscription, lastDecision: "continue" }
          : subscription,
      ),
    );
  }

  function handleCancelSubscription(subscriptionId) {
    setSubscriptions((currentSubscriptions) =>
      currentSubscriptions.map((subscription) =>
        subscription.id === subscriptionId
          ? { ...subscription, lastDecision: "cancel", status: "canceled" }
          : subscription,
      ),
    );
  }

  function handleDeleteSubscription(subscriptionId) {
    const subscription = subscriptions.find(
      (currentSubscription) => currentSubscription.id === subscriptionId,
    );

    if (!subscription) {
      return;
    }

    const confirmed = window.confirm(`Delete "${subscription.name}"?`);

    if (!confirmed) {
      return;
    }

    setSubscriptions((currentSubscriptions) =>
      currentSubscriptions.filter(
        (currentSubscription) => currentSubscription.id !== subscriptionId,
      ),
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8">
        <p className="mb-4 inline-flex rounded-full bg-fuchsia-400/10 px-4 py-2 text-sm font-medium text-fuchsia-300">
          Subscriptions
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Catch subscriptions before they charge again.
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
          Track recurring payments and choose when Budget Buddy should remind
          you to keep or cancel before the next payment date.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Active subscriptions</p>
            <p className="mt-2 text-2xl font-black">{activeCount}</p>
          </div>
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Estimated monthly cost</p>
            <p className="mt-2 text-2xl font-black">
              {formatCurrency(monthlyCost)}
            </p>
          </div>
          <div className="rounded-3xl bg-slate-900/60 p-5">
            <p className="text-sm text-slate-400">Reminders due</p>
            <p className="mt-2 text-2xl font-black">{dueReminders.length}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <p>{notificationStatus}</p>
          <button
            className="rounded-full border border-fuchsia-300/40 px-4 py-2 font-semibold text-fuchsia-200 transition hover:bg-fuchsia-300/10"
            onClick={handleEnableNotifications}
            type="button"
          >
            Enable browser reminders
          </button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <SubscriptionForm onAddSubscription={handleAddSubscription} />
        <SubscriptionList
          onCancelSubscription={handleCancelSubscription}
          onDeleteSubscription={handleDeleteSubscription}
          onKeepSubscription={handleKeepSubscription}
          subscriptions={subscriptions}
        />
      </div>
    </main>
  );
}

export default SubscriptionsPage;
