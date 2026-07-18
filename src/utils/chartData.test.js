import { describe, expect, it } from "vitest";
import {
  createBudgetActualData,
  createIncomeExpenseData,
  createMonthlyTrendData,
  createSpendingByCategoryData,
} from "./chartData";

const transactions = [
  {
    amountValue: 1000,
    category: "Income",
    dateValue: "2026-07-01",
    type: "income",
  },
  {
    amountValue: 80,
    category: "Food",
    dateValue: "2026-07-02",
    type: "expense",
  },
  {
    amountValue: 20,
    category: "Transport",
    dateValue: "2026-07-02",
    type: "expense",
  },
  {
    amountValue: 40,
    category: "Food",
    dateValue: "2026-07-03",
    type: "expense",
  },
];

describe("chartData", () => {
  it("groups spending by category from highest to lowest", () => {
    expect(createSpendingByCategoryData(transactions)).toEqual([
      { amount: 120, category: "Food" },
      { amount: 20, category: "Transport" },
    ]);
  });

  it("creates income vs expense data", () => {
    expect(createIncomeExpenseData(transactions)).toEqual([
      { amount: 1000, name: "Income" },
      { amount: 140, name: "Expenses" },
    ]);
  });

  it("creates signed daily balance trend data", () => {
    expect(createMonthlyTrendData(transactions)).toEqual([
      { balanceChange: 1000, date: "2026-07-01" },
      { balanceChange: -100, date: "2026-07-02" },
      { balanceChange: -40, date: "2026-07-03" },
    ]);
  });

  it("maps budget categories into budget actual chart data", () => {
    expect(
      createBudgetActualData([{ limit: 300, name: "Food", spent: 120 }]),
    ).toEqual([{ category: "Food", limit: 300, spent: 120 }]);
  });
});
