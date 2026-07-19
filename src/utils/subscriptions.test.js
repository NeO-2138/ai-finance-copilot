import { describe, expect, it } from "vitest";
import {
  calculateDaysUntil,
  calculateMonthlySubscriptionCost,
  getDueSubscriptionReminders,
  getSubscriptionReminderText,
  isSubscriptionReminderDue,
} from "./subscriptions";

const subscriptions = [
  {
    amount: 10,
    billingCycle: "monthly",
    nextPaymentDate: "2026-07-22",
    reminderDaysBefore: 3,
    status: "active",
  },
  {
    amount: 52,
    billingCycle: "yearly",
    nextPaymentDate: "2026-08-01",
    reminderDaysBefore: 7,
    status: "active",
  },
  {
    amount: 4,
    billingCycle: "weekly",
    nextPaymentDate: "2026-07-20",
    reminderDaysBefore: 2,
    status: "canceled",
  },
];

describe("subscriptions", () => {
  it("calculates days until a payment date", () => {
    expect(calculateDaysUntil("2026-07-22", "2026-07-19")).toBe(3);
  });

  it("knows when a reminder is due", () => {
    expect(isSubscriptionReminderDue(subscriptions[0], "2026-07-19")).toBe(true);
    expect(isSubscriptionReminderDue(subscriptions[1], "2026-07-19")).toBe(false);
    expect(isSubscriptionReminderDue(subscriptions[2], "2026-07-19")).toBe(false);
  });

  it("creates readable reminder text", () => {
    expect(getSubscriptionReminderText(subscriptions[0], "2026-07-19")).toBe(
      "Renews in 3 days",
    );
  });

  it("estimates monthly subscription cost", () => {
    expect(calculateMonthlySubscriptionCost(subscriptions)).toBeCloseTo(14.33, 2);
  });

  it("returns due reminders only", () => {
    expect(getDueSubscriptionReminders(subscriptions, "2026-07-19")).toEqual([
      subscriptions[0],
    ]);
  });
});
