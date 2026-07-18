export function calculateSavingsGoalProgress(goal) {
  if (goal.targetAmount <= 0) {
    return 0;
  }

  return Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100);
}

export function calculateSavingsGoalRemaining(goal) {
  return Math.max(goal.targetAmount - goal.currentAmount, 0);
}

export function calculateTotalSavingsProgress(goals) {
  const currentAmount = goals.reduce(
    (total, goal) => total + goal.currentAmount,
    0,
  );
  const targetAmount = goals.reduce((total, goal) => total + goal.targetAmount, 0);

  if (targetAmount <= 0) {
    return {
      currentAmount,
      progress: 0,
      remainingAmount: 0,
      targetAmount,
    };
  }

  return {
    currentAmount,
    progress: Math.min(Math.round((currentAmount / targetAmount) * 100), 100),
    remainingAmount: Math.max(targetAmount - currentAmount, 0),
    targetAmount,
  };
}
