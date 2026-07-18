import { describe, expect, it } from "vitest";
import { createFinancialInsights } from "./insightRules";

const transactions = [
  {
    amountValue: 1000,
    category: "Income",
    name: "Paycheck",
    type: "income",
  },
  {
    amountValue: 180,
    category: "Food",
    name: "Groceries",
    type: "expense",
  },
  {
    amountValue: 60,
    category: "Transport",
    name: "Train",
    type: "expense",
  },
];

describe("insightRules", () => {
  it("creates budget, spending pattern, and savings insights", () => {
    const insights = createFinancialInsights(transactions, [
      { limit: 150, name: "Food", spent: 180 },
      { limit: 100, name: "Transport", spent: 60 },
    ]);

    expect(insights).toHaveLength(3);
    expect(insights[0]).toMatchObject({
      id: "budget-risk",
      label: "Budget alert",
      tone: "rose",
    });
    expect(insights[1]).toMatchObject({
      id: "top-category",
      label: "Spending pattern",
      tone: "amber",
    });
    expect(insights[2]).toMatchObject({
      id: "savings-buffer",
      label: "Savings buffer",
      tone: "emerald",
    });
  });

  it("creates an empty-state insight when there is no financial data", () => {
    expect(createFinancialInsights([], [])).toEqual([
      {
        body: "Once income and expenses are tracked, Budget Buddy can highlight spending patterns and budget risks.",
        id: "empty-state",
        label: "First step",
        title: "Add transactions to unlock personalized insights.",
        tone: "sky",
      },
    ]);
  });
});
