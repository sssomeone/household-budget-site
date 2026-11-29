// Hearth Ledger — money helpers.
//
// Small, pure functions every view shares: formatting dollars, adding
// up a month, and the 50/30/20 split. Nothing here touches the page;
// the views call these and render what comes back.

import { CATEGORIES } from "./data.js";

/** Look a category up by id; falls back to a plain grey "Other". */
export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || {
    id, label: "Other", group: "wants", color: "#8d8d8d",
  };
}

/** $1,234.56 — always two decimals, always a dollar sign. */
export function fmtMoney(n) {
  const v = Number(n) || 0;
  return "$" + v.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** $1,235 — whole dollars, for big headline figures. */
export function fmtWhole(n) {
  const v = Number(n) || 0;
  return "$" + Math.round(v).toLocaleString("en-US");
}

/** +$12.34 or -$12.34, for over/under lines. */
export function fmtSigned(n) {
  const v = Number(n) || 0;
  return (v >= 0 ? "+" : "-") + fmtMoney(Math.abs(v));
}

/** 34.5% — one decimal, no fuss. */
export function fmtPct(n) {
  return (Number(n) || 0).toFixed(1) + "%";
}

/** Add up every value of a {category: amount} map. */
export function sumMap(map) {
  return Object.values(map).reduce((total, v) => total + (Number(v) || 0), 0);
}

/** A month's take-home pay: Maya's plus Alex's. */
export function monthIncome(month) {
  return (month.income.maya || 0) + (month.income.alex || 0);
}

/** What a month actually spent, savings included. */
export function monthSpent(month) {
  return sumMap(month.actual);
}

/** What a month spent before savings — the day-to-day money. */
export function monthDayToDay(month) {
  return sumMap(month.actual) - (month.actual.savings || 0);
}

/** What is left at the end of a month: income minus everything. */
export function monthLeftover(month) {
  return monthIncome(month) - monthSpent(month);
}

/** Savings rate: the share of take-home pay that went to savings. */
export function savingsRate(month) {
  const income = monthIncome(month);
  if (!income) return 0;
  return ((month.actual.savings || 0) / income) * 100;
}

/**
 * The 50/30/20 split for a month, from its actuals: needs, wants and
 * savings as shares of income. Giving rides with wants; the leftover
 * is counted with savings, since it is money kept, not spent.
 */
export function fiftyThirtyTwenty(month) {
  const income = monthIncome(month) || 1;
  let needs = 0;
  let wants = 0;
  for (const cat of CATEGORIES) {
    const amount = month.actual[cat.id] || 0;
    if (cat.group === "needs") needs += amount;
    else if (cat.group === "wants") wants += amount;
  }
  const saved = (month.actual.savings || 0) + monthLeftover(month);
  return {
    needs: (needs / income) * 100,
    wants: (wants / income) * 100,
    savings: (saved / income) * 100,
    needsDollars: needs,
    wantsDollars: wants,
    savingsDollars: saved,
  };
}

/** How far a category ran over (positive) or under (negative) budget. */
export function overUnder(month, catId) {
  return (month.actual[catId] || 0) - (month.budget[catId] || 0);
}

/** Share of budget used, as a percent — over 100 means over budget. */
export function budgetUsedPct(month, catId) {
  const budget = month.budget[catId] || 0;
  if (!budget) return 0;
  return ((month.actual[catId] || 0) / budget) * 100;
}

/** Add up transactions per category for one month. */
export function spendingByCategory(transactions) {
  const totals = {};
  for (const t of transactions) {
    totals[t.cat] = (totals[t.cat] || 0) + t.amount;
  }
  return totals;
}

/** The biggest movers between two months, biggest rise first. */
export function categoryMovers(older, newer) {
  const rows = [];
  for (const cat of CATEGORIES) {
    if (cat.id === "savings" || cat.id === "housing") continue;
    const before = older.actual[cat.id] || 0;
    const after = newer.actual[cat.id] || 0;
    const change = after - before;
    const changePct = before ? (change / before) * 100 : 0;
    rows.push({ cat, before, after, change, changePct });
  }
  rows.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  return rows;
}

/** "Nov 3" — a short date for transaction rows. */
export function fmtShortDate(iso) {
  const parts = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[Number(parts[1]) - 1] || "";
  return month + " " + Number(parts[2]);
}

/** "28 November 2026" — for the page footer and the bills view. */
export function fmtLongDate(iso) {
  const parts = iso.split("-");
  const months = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  return Number(parts[2]) + " " + (months[Number(parts[1]) - 1] || "") + " " + parts[0];
}
