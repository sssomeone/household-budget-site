// Hearth Ledger — the Rivera household's budget data.
//
// Everything on the site comes from this file: three months of budgets,
// the card transactions behind them, the recurring bills and the savings
// goals. The numbers are a coherent demo household: Maya teaches, Alex
// nurses, Leo (8) and Nora (5) keep them busy. November 2026 is the
// current month; September and October are kept so the trend and the
// month switcher have something real to show.

export const HOUSEHOLD = {
  name: "The Rivera Household",
  members: "Maya & Alex, with Leo (8) and Nora (5)",
  home: "3-bedroom house, Maplewood",
  currency: "USD",
  currentMonth: "2026-11",
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", group: "needs", color: "#2f5d3a" },
  { id: "groceries", label: "Groceries", group: "needs", color: "#7ba05b" },
  { id: "dining", label: "Dining out", group: "wants", color: "#c96f3f" },
  { id: "transport", label: "Transport", group: "needs", color: "#4a7fa5" },
  { id: "utilities", label: "Utilities", group: "needs", color: "#8a6fb8" },
  { id: "kids", label: "Kids & school", group: "needs", color: "#d9a441" },
  { id: "health", label: "Health", group: "needs", color: "#c65b7c" },
  { id: "fun", label: "Entertainment", group: "wants", color: "#e07856" },
  { id: "shopping", label: "Shopping & home", group: "wants", color: "#5b8c8a" },
  { id: "personal", label: "Personal", group: "wants", color: "#a084ca" },
  { id: "subs", label: "Subscriptions", group: "wants", color: "#8d8d8d" },
  { id: "giving", label: "Giving", group: "wants", color: "#b08968" },
  { id: "savings", label: "Savings", group: "savings", color: "#2f5d3a" },
];

// Monthly income: Maya's teaching pay and Alex's nursing pay, take-home.
export const MONTHS = [
  {
    id: "2026-11",
    label: "November 2026",
    short: "Nov",
    income: { maya: 3900, alex: 4500 },
    budget: {
      housing: 1850, groceries: 760, dining: 300, transport: 420,
      utilities: 275, kids: 330, health: 215, fun: 170, shopping: 250,
      personal: 220, subs: 85, giving: 100, savings: 2900,
    },
    actual: {
      housing: 1850, groceries: 812, dining: 341, transport: 388,
      utilities: 291, kids: 356, health: 187, fun: 142, shopping: 298,
      personal: 205, subs: 85, giving: 100, savings: 2900,
    },
  },
  {
    id: "2026-10",
    label: "October 2026",
    short: "Oct",
    income: { maya: 3900, alex: 4500 },
    budget: {
      housing: 1850, groceries: 760, dining: 300, transport: 420,
      utilities: 275, kids: 330, health: 215, fun: 170, shopping: 250,
      personal: 220, subs: 85, giving: 100, savings: 2900,
    },
    actual: {
      housing: 1850, groceries: 789, dining: 298, transport: 402,
      utilities: 268, kids: 341, health: 203, fun: 165, shopping: 271,
      personal: 198, subs: 85, giving: 100, savings: 2900,
    },
  },
  {
    id: "2026-09",
    label: "September 2026",
    short: "Sep",
    income: { maya: 3900, alex: 4500 },
    budget: {
      housing: 1850, groceries: 740, dining: 280, transport: 400,
      utilities: 260, kids: 310, health: 200, fun: 160, shopping: 240,
      personal: 200, subs: 85, giving: 100, savings: 2800,
    },
    actual: {
      housing: 1850, groceries: 771, dining: 312, transport: 395,
      utilities: 254, kids: 322, health: 176, fun: 188, shopping: 263,
      personal: 214, subs: 85, giving: 100, savings: 2800,
    },
  },
];

// Nine months of totals for the trend chart (income, spending without
// savings, and savings). The last three match the months above.
export const HISTORY = [
  { id: "2026-03", label: "Mar", income: 8400, spent: 4960, saved: 2800 },
  { id: "2026-04", label: "Apr", income: 8400, spent: 5010, saved: 2800 },
  { id: "2026-05", label: "May", income: 8400, spent: 5120, saved: 2800 },
  { id: "2026-06", label: "Jun", income: 8400, spent: 4890, saved: 2900 },
  { id: "2026-07", label: "Jul", income: 8600, spent: 5340, saved: 2900 },
  { id: "2026-08", label: "Aug", income: 8400, spent: 4980, saved: 2900 },
  { id: "2026-09", label: "Sep", income: 8400, spent: 4930, saved: 2800 },
  { id: "2026-10", label: "Oct", income: 8400, spent: 4970, saved: 2900 },
  { id: "2026-11", label: "Nov", income: 8400, spent: 5055, saved: 2900 },
];

// Card transactions. Each month's rows add up to that month's actuals
// for the categories they cover; housing, utilities and savings move
// by bill or transfer instead, so they do not appear here.
export const TRANSACTIONS = {
  "2026-11": [
    { date: "2026-11-01", merchant: "Corner Bakery", cat: "dining", amount: 24.50 },
    { date: "2026-11-02", merchant: "Green Market", cat: "groceries", amount: 96.40 },
    { date: "2026-11-03", merchant: "Shell", cat: "transport", amount: 48.00 },
    { date: "2026-11-03", merchant: "Home Depot", cat: "shopping", amount: 86.40 },
    { date: "2026-11-04", merchant: "School lunch account", cat: "kids", amount: 45.00 },
    { date: "2026-11-05", merchant: "Costco", cat: "groceries", amount: 148.20 },
    { date: "2026-11-05", merchant: "CVS Pharmacy", cat: "health", amount: 34.20 },
    { date: "2026-11-06", merchant: "Piano lessons — Ms. Hart", cat: "kids", amount: 120.00 },
    { date: "2026-11-07", merchant: "Sushi Yama", cat: "dining", amount: 68.00 },
    { date: "2026-11-07", merchant: "Regal Cinema", cat: "fun", amount: 38.00 },
    { date: "2026-11-08", merchant: "Pizza Palace", cat: "dining", amount: 32.75 },
    { date: "2026-11-08", merchant: "Great Clips", cat: "personal", amount: 55.00 },
    { date: "2026-11-09", merchant: "Green Market", cat: "groceries", amount: 74.15 },
    { date: "2026-11-10", merchant: "Metro card reload", cat: "transport", amount: 60.00 },
    { date: "2026-11-10", merchant: "Target", cat: "shopping", amount: 74.25 },
    { date: "2026-11-11", merchant: "Soccer gear — Dick's", cat: "kids", amount: 68.50 },
    { date: "2026-11-12", merchant: "Shell", cat: "transport", amount: 52.40 },
    { date: "2026-11-12", merchant: "Dentist copay", cat: "health", amount: 85.00 },
    { date: "2026-11-13", merchant: "Trader Joe's", cat: "groceries", amount: 88.60 },
    { date: "2026-11-13", merchant: "Anytime Fitness", cat: "personal", amount: 45.00 },
    { date: "2026-11-14", merchant: "Thai Orchid", cat: "dining", amount: 46.20 },
    { date: "2026-11-14", merchant: "Board game — Target", cat: "fun", amount: 30.00 },
    { date: "2026-11-15", merchant: "Blue Bottle Coffee", cat: "dining", amount: 18.40 },
    { date: "2026-11-16", merchant: "Costco", cat: "groceries", amount: 132.75 },
    { date: "2026-11-17", merchant: "Uber", cat: "transport", amount: 28.50 },
    { date: "2026-11-17", merchant: "Amazon", cat: "shopping", amount: 92.10 },
    { date: "2026-11-18", merchant: "School supplies — Staples", cat: "kids", amount: 42.75 },
    { date: "2026-11-19", merchant: "Shell", cat: "transport", amount: 46.80 },
    { date: "2026-11-19", merchant: "CVS Pharmacy", cat: "health", amount: 27.80 },
    { date: "2026-11-19", merchant: "Salon 44", cat: "personal", amount: 65.00 },
    { date: "2026-11-20", merchant: "Green Market", cat: "groceries", amount: 91.30 },
    { date: "2026-11-21", merchant: "Burger Joint", cat: "dining", amount: 41.30 },
    { date: "2026-11-21", merchant: "Movie rental", cat: "fun", amount: 12.00 },
    { date: "2026-11-22", merchant: "Blue Bottle Coffee", cat: "dining", amount: 12.60 },
    { date: "2026-11-24", merchant: "Trader Joe's", cat: "groceries", amount: 104.85 },
    { date: "2026-11-24", merchant: "City parking", cat: "transport", amount: 18.00 },
    { date: "2026-11-24", merchant: "Target", cat: "shopping", amount: 45.25 },
    { date: "2026-11-25", merchant: "Art class — Nora", cat: "kids", amount: 79.75 },
    { date: "2026-11-25", merchant: "Bookshop", cat: "personal", amount: 40.00 },
    { date: "2026-11-26", merchant: "Shell", cat: "transport", amount: 54.30 },
    { date: "2026-11-26", merchant: "Eye exam copay", cat: "health", amount: 40.00 },
    { date: "2026-11-27", merchant: "Green Market", cat: "groceries", amount: 75.75 },
    { date: "2026-11-27", merchant: "Olive Garden", cat: "dining", amount: 97.25 },
    { date: "2026-11-27", merchant: "Concert tickets", cat: "fun", amount: 62.00 },
    { date: "2026-11-28", merchant: "DMV registration", cat: "transport", amount: 80.00 },
  ],
  "2026-10": [
    { date: "2026-10-02", merchant: "Costco", cat: "groceries", amount: 210.40 },
    { date: "2026-10-03", merchant: "Shell", cat: "transport", amount: 52.00 },
    { date: "2026-10-05", merchant: "Sushi Yama", cat: "dining", amount: 72.00 },
    { date: "2026-10-06", merchant: "Piano lessons — Ms. Hart", cat: "kids", amount: 120.00 },
    { date: "2026-10-08", merchant: "Green Market", cat: "groceries", amount: 118.60 },
    { date: "2026-10-09", merchant: "CVS Pharmacy", cat: "health", amount: 41.20 },
    { date: "2026-10-11", merchant: "Regal Cinema", cat: "fun", amount: 42.00 },
    { date: "2026-10-12", merchant: "Target", cat: "shopping", amount: 88.30 },
    { date: "2026-10-13", merchant: "Great Clips", cat: "personal", amount: 58.00 },
    { date: "2026-10-14", merchant: "Car service — Civic", cat: "transport", amount: 129.00 },
    { date: "2026-10-15", merchant: "Gym quarterly", cat: "personal", amount: 140.00 },
    { date: "2026-10-15", merchant: "Trader Joe's", cat: "groceries", amount: 96.30 },
    { date: "2026-10-16", merchant: "Metro card reload", cat: "transport", amount: 60.00 },
    { date: "2026-10-17", merchant: "Thai Orchid", cat: "dining", amount: 52.75 },
    { date: "2026-10-18", merchant: "School lunch account", cat: "kids", amount: 48.00 },
    { date: "2026-10-19", merchant: "Olive Garden", cat: "dining", amount: 90.25 },
    { date: "2026-10-20", merchant: "Dentist copay", cat: "health", amount: 95.00 },
    { date: "2026-10-21", merchant: "Amazon", cat: "shopping", amount: 104.60 },
    { date: "2026-10-22", merchant: "Art class — Nora", cat: "kids", amount: 76.50 },
    { date: "2026-10-23", merchant: "Shell", cat: "transport", amount: 58.40 },
    { date: "2026-10-24", merchant: "Pizza Palace", cat: "dining", amount: 34.50 },
    { date: "2026-10-25", merchant: "Concert tickets", cat: "fun", amount: 98.00 },
    { date: "2026-10-26", merchant: "Costco", cat: "groceries", amount: 188.20 },
    { date: "2026-10-27", merchant: "Uber", cat: "transport", amount: 31.60 },
    { date: "2026-10-28", merchant: "CVS Pharmacy", cat: "health", amount: 66.80 },
    { date: "2026-10-28", merchant: "Soccer gear — Dick's", cat: "kids", amount: 96.50 },
    { date: "2026-10-29", merchant: "Shell", cat: "transport", amount: 71.00 },
    { date: "2026-10-29", merchant: "Home Depot", cat: "shopping", amount: 78.10 },
    { date: "2026-10-30", merchant: "Green Market", cat: "groceries", amount: 175.50 },
    { date: "2026-10-30", merchant: "Movie rental", cat: "fun", amount: 25.00 },
    { date: "2026-10-31", merchant: "Burger Joint", cat: "dining", amount: 48.50 },
  ],
  "2026-09": [
    { date: "2026-09-02", merchant: "Costco", cat: "groceries", amount: 198.50 },
    { date: "2026-09-05", merchant: "Shell", cat: "transport", amount: 55.00 },
    { date: "2026-09-07", merchant: "Sushi Yama", cat: "dining", amount: 88.00 },
    { date: "2026-09-08", merchant: "Great Clips", cat: "personal", amount: 74.00 },
    { date: "2026-09-09", merchant: "Piano lessons — Ms. Hart", cat: "kids", amount: 120.00 },
    { date: "2026-09-11", merchant: "Green Market", cat: "groceries", amount: 172.30 },
    { date: "2026-09-12", merchant: "Car service — Civic", cat: "transport", amount: 150.00 },
    { date: "2026-09-14", merchant: "CVS Pharmacy", cat: "health", amount: 76.00 },
    { date: "2026-09-15", merchant: "Gym quarterly", cat: "personal", amount: 140.00 },
    { date: "2026-09-16", merchant: "Regal Cinema", cat: "fun", amount: 88.00 },
    { date: "2026-09-18", merchant: "Home Depot", cat: "shopping", amount: 263.00 },
    { date: "2026-09-20", merchant: "Metro card reload", cat: "transport", amount: 60.00 },
    { date: "2026-09-21", merchant: "Dentist copay", cat: "health", amount: 100.00 },
    { date: "2026-09-22", merchant: "Trader Joe's", cat: "groceries", amount: 240.20 },
    { date: "2026-09-24", merchant: "Thai Orchid", cat: "dining", amount: 96.50 },
    { date: "2026-09-25", merchant: "Shell", cat: "transport", amount: 130.00 },
    { date: "2026-09-26", merchant: "Art class — Nora", cat: "kids", amount: 202.00 },
    { date: "2026-09-27", merchant: "Concert tickets", cat: "fun", amount: 100.00 },
    { date: "2026-09-28", merchant: "Green Market", cat: "groceries", amount: 160.00 },
    { date: "2026-09-30", merchant: "Olive Garden", cat: "dining", amount: 127.50 },
  ],
};

// Recurring bills for November. "paid" holds the day it was paid;
// a bill with no paid day is still open. The site lets the household
// mark one paid, which moves it out of "still to pay".
export const BILLS = [
  { name: "Mortgage", detail: "Maplewood home loan", amount: 1850, dueDay: 1, paidDay: 1, auto: true },
  { name: "Gym — Anytime Fitness", detail: "Family membership", amount: 45, dueDay: 3, paidDay: 3, auto: true },
  { name: "Streaming", detail: "Netflix + Hulu", amount: 32, dueDay: 5, paidDay: 5, auto: true },
  { name: "Internet", detail: "Fiber 500 Mbps", amount: 75, dueDay: 8, paidDay: 8, auto: true },
  { name: "Electric", detail: "City Power", amount: 132, dueDay: 12, paidDay: 12, auto: false },
  { name: "Water & sewer", detail: "City Water", amount: 68, dueDay: 15, paidDay: 14, auto: false },
  { name: "Mobile", detail: "Two lines, unlimited", amount: 110, dueDay: 20, paidDay: 20, auto: true },
  { name: "Home insurance", detail: "Annual premium, monthly", amount: 96, dueDay: 28, paidDay: null, auto: false },
  { name: "Car insurance", detail: "Two cars, full cover", amount: 148, dueDay: 30, paidDay: null, auto: false },
];

// Savings goals. "saved" is what is in the pot today.
export const GOALS = [
  { id: "emergency", name: "Emergency fund", note: "Six months of essentials, for the unexpected", target: 15000, saved: 11400, color: "#2f5d3a" },
  { id: "vacation", name: "Colorado vacation", note: "A week in the mountains next July — cabin, lift tickets, gas", target: 3200, saved: 1850, color: "#4a7fa5" },
  { id: "car", name: "Next car", note: "Replace the 2016 Civic before it gives up", target: 8000, saved: 2300, color: "#c96f3f" },
  { id: "home", name: "Home refresh", note: "New paint, a rug, and Leo's desk", target: 1500, saved: 620, color: "#d9a441" },
];
