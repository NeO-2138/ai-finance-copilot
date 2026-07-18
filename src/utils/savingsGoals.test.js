import { describe, expect, it } from "vitest";
import {
  calculateSavingsGoalProgress,
  calculateSavingsGoalRemaining,
  calculateTotalSavingsProgress,
} from "./savingsGoals";

describe("savingsGoals", () => {
  it("calculates individual goal progress with a 100% cap", () => {
    expect(
      calculateSavingsGoalProgress({
        currentAmount: 120,
        targetAmount: 100,
      }),
    ).toBe(100);
  });

  it("calculates remaining amount with a zero floor", () => {
    expect(
      calculateSavingsGoalRemaining({
        currentAmount: 120,
        targetAmount: 100,
      }),
    ).toBe(0);
  });

  it("calculates total savings progress across goals", () => {
    expect(
      calculateTotalSavingsProgress([
        { currentAmount: 50, targetAmount: 100 },
        { currentAmount: 150, targetAmount: 300 },
      ]),
    ).toEqual({
      currentAmount: 200,
      progress: 50,
      remainingAmount: 200,
      targetAmount: 400,
    });
  });
});
