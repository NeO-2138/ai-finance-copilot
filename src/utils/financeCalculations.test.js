import { describe, expect, it } from "vitest";
import {
  calculateTransactionSummary,
  createSummaryCards,
  formatCurrency,
} from "./financeCalculations";

const transactions = [
  {
    amountValue: 1200,
    type: "income",
  },
  {
    amountValue: 200,
    type: "expense",
  },
  {
    amountValue: 50,
    type: "expense",
  },
];

describe("financeCalculations", () => {
  it("formats currency in US dollars", () => {
    expect(formatCurrency(42)).toBe("$42.00");
  });

  it("calculates income, expenses, remaining budget, and savings", () => {
    expect(calculateTransactionSummary(transactions)).toEqual({
      estimatedSavings: 950,
      expenses: 250,
      income: 1200,
      remaining: 950,
    });
  });

  it("creates dashboard summary cards from transactions", () => {
    const cards = createSummaryCards(transactions);

    expect(cards).toHaveLength(4);
    expect(cards[0]).toMatchObject({
      detail: "1 income entries",
      label: "Monthly income",
      value: "$1,200.00",
    });
    expect(cards[2]).toMatchObject({
      detail: "Still within your income",
      label: "Remaining budget",
      value: "$950.00",
    });
  });
});
