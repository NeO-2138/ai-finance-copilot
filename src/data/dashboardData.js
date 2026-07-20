export const navigationItems = [
  { label: "Dashboard", value: "dashboard" },
  { label: "Transactions", value: "transactions" },
  { label: "Budgets", value: "budgets" },
  { label: "Savings", value: "savings" },
  { label: "Subscriptions", value: "subscriptions" },
  { label: "Insights", value: "insights" },
  { label: "BudgetBuddyAI", value: "budgetBuddyAi" },
  { label: "Account", value: "auth" },
];

export const summaryCards = [
  {
    label: "Monthly income",
    value: "$3,250",
    detail: "+$400 from last month",
    tone: "emerald",
  },
  {
    label: "Monthly expenses",
    value: "$1,940",
    detail: "60% of income used",
    tone: "sky",
  },
  {
    label: "Remaining budget",
    value: "$760",
    detail: "Good breathing room",
    tone: "amber",
  },
  {
    label: "Estimated savings",
    value: "$550",
    detail: "On track for this month",
    tone: "violet",
  },
];

export const recentTransactions = [
  {
    id: "sample-income-job",
    type: "income",
    name: "Part-time job",
    category: "Income",
    amount: "+$850.00",
    amountValue: 850,
    date: "Jul 16",
    dateValue: "2026-07-16",
  },
  {
    id: "sample-groceries",
    type: "expense",
    name: "Groceries",
    category: "Food",
    amount: "-$74.00",
    amountValue: 74,
    date: "Jul 15",
    dateValue: "2026-07-15",
  },
  {
    id: "sample-bus-pass",
    type: "expense",
    name: "Bus pass",
    category: "Transport",
    amount: "-$42.00",
    amountValue: 42,
    date: "Jul 14",
    dateValue: "2026-07-14",
  },
  {
    id: "sample-coffee",
    type: "expense",
    name: "Coffee with friends",
    category: "Dining",
    amount: "-$18.00",
    amountValue: 18,
    date: "Jul 13",
    dateValue: "2026-07-13",
  },
];

export const budgetCategories = [
  { id: "budget-food", name: "Food", spent: 420, limit: 600 },
  { id: "budget-transport", name: "Transport", spent: 170, limit: 250 },
  { id: "budget-entertainment", name: "Entertainment", spent: 210, limit: 200 },
];

export const savingsGoals = [
  {
    currentAmount: 650,
    id: "goal-emergency-fund",
    name: "Starter emergency fund",
    targetAmount: 1000,
    targetDate: "2026-09-30",
  },
  {
    currentAmount: 180,
    id: "goal-new-laptop",
    name: "New laptop",
    targetAmount: 900,
    targetDate: "2026-12-15",
  },
];

export const subscriptions = [
  {
    amount: 15.99,
    billingCycle: "monthly",
    category: "Entertainment",
    id: "subscription-streaming",
    name: "StreamFlix",
    nextPaymentDate: "2026-07-22",
    reminderDaysBefore: 3,
    status: "active",
  },
  {
    amount: 9.99,
    billingCycle: "monthly",
    category: "Music",
    id: "subscription-music",
    name: "Daily Beats",
    nextPaymentDate: "2026-07-28",
    reminderDaysBefore: 7,
    status: "active",
  },
];
