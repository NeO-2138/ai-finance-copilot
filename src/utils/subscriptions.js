const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function getTodayDateValue() {
  return new Date().toISOString().slice(0, 10);
}

export function calculateDaysUntil(dateValue, todayValue = getTodayDateValue()) {
  const today = new Date(`${todayValue}T00:00:00`);
  const targetDate = new Date(`${dateValue}T00:00:00`);

  return Math.ceil((targetDate - today) / millisecondsPerDay);
}

export function isSubscriptionReminderDue(
  subscription,
  todayValue = getTodayDateValue(),
) {
  if (subscription.status === "canceled") {
    return false;
  }

  const daysUntilPayment = calculateDaysUntil(
    subscription.nextPaymentDate,
    todayValue,
  );

  return (
    daysUntilPayment >= 0 &&
    daysUntilPayment <= subscription.reminderDaysBefore
  );
}

export function getSubscriptionReminderText(
  subscription,
  todayValue = getTodayDateValue(),
) {
  const daysUntilPayment = calculateDaysUntil(
    subscription.nextPaymentDate,
    todayValue,
  );

  if (daysUntilPayment === 0) {
    return "Renews today";
  }

  if (daysUntilPayment === 1) {
    return "Renews tomorrow";
  }

  if (daysUntilPayment < 0) {
    return "Payment date passed";
  }

  return `Renews in ${daysUntilPayment} days`;
}

export function calculateMonthlySubscriptionCost(subscriptions) {
  return subscriptions
    .filter((subscription) => subscription.status !== "canceled")
    .reduce((total, subscription) => {
      if (subscription.billingCycle === "weekly") {
        return total + subscription.amount * 4;
      }

      if (subscription.billingCycle === "yearly") {
        return total + subscription.amount / 12;
      }

      return total + subscription.amount;
    }, 0);
}

export function getDueSubscriptionReminders(
  subscriptions,
  todayValue = getTodayDateValue(),
) {
  return subscriptions.filter((subscription) =>
    isSubscriptionReminderDue(subscription, todayValue),
  );
}
