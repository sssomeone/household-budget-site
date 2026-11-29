// Hearth Ledger — the app itself.
//
// A tiny hash router over the views: it keeps the household's state
// (budget edits, added purchases, paid bills, goal top-ups) in memory
// and in localStorage, renders the route into #view, and wires up
// every control the views declare. The demo data in data.js is the
// starting point; anything the household changes is theirs.

import { BILLS, CATEGORIES, GOALS, HISTORY, HOUSEHOLD, MONTHS, TRANSACTIONS } from "./data.js";
import { drawBars, drawDonut, drawRing } from "./charts.js";
import {
  renderBills, renderBudget, renderGoals, renderInsights,
  renderOverview, renderSpending, txRow,
} from "./views.js";
import { fmtMoney, monthIncome } from "./money.js";

const STORAGE_KEY = "hearth-ledger-v1";
const TODAY_ISO = "2026-11-28";
const TODAY_DAY = 28;

/** The seed state: the demo data, untouched, before any edits. */
function seedState() {
  return {
    monthId: HOUSEHOLD.currentMonth,
    budgets: Object.fromEntries(
      MONTHS.map((m) => [m.id, { ...m.budget }])
    ),
    addedTx: Object.fromEntries(MONTHS.map((m) => [m.id, []])),
    removedTx: [],
    billPaid: Object.fromEntries(
      BILLS.filter((b) => b.paidDay != null).map((b) => [b.name, b.paidDay])
    ),
    goalExtra: Object.fromEntries(GOALS.map((g) => [g.id, 0])),
    customGoals: [],
    filter: { cat: "all", q: "" },
    editingCat: null,
  };
}

/** Load the saved state, or start from the seed. */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const saved = JSON.parse(raw);
    const state = seedState();
    for (const key of Object.keys(state)) {
      if (saved[key] !== undefined) state[key] = saved[key];
    }
    return state;
  } catch {
    return seedState();
  }
}

/** Persist the state, quietly ignoring a full or blocked store. */
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A private window or a full store: the page still works in memory.
  }
}

const state = loadState();

/** The month object for an id, or the current month. */
function monthById(id) {
  return MONTHS.find((m) => m.id === id) || MONTHS[0];
}

/** The month before this one, for the movers comparison. */
function prevMonthOf(month) {
  const idx = MONTHS.findIndex((m) => m.id === month.id);
  return MONTHS[idx + 1] || null;
}

/** The budget for a category this month, with the household's edits. */
function budgetOf(monthId, catId) {
  return state.budgets[monthId]?.[catId] ?? 0;
}

/** What a category actually cost this month, edits included. */
function actualOf(monthId, catId) {
  const base = monthById(monthId).actual[catId] || 0;
  const added = (state.addedTx[monthId] || [])
    .filter((t) => t.cat === catId)
    .reduce((a, t) => a + t.amount, 0);
  return base + added;
}

/** Every transaction for a month: the demo rows plus the household's. */
function transactionsOf(monthId) {
  const base = (TRANSACTIONS[monthId] || []).map((t) => ({ ...t, added: false }));
  const added = (state.addedTx[monthId] || []).map((t) => ({ ...t, added: true }));
  const removed = new Set(state.removedTx);
  return [...base, ...added]
    .filter((t) => !removed.has(t.id))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** The bills with their paid state applied. */
function billsOf() {
  return BILLS.map((b) => ({
    ...b,
    paidDay: state.billPaid[b.name] ?? null,
  }));
}

/** The goals with top-ups and custom goals applied. */
function goalsOf() {
  const base = GOALS.map((g) => ({
    ...g,
    saved: g.saved + (state.goalExtra[g.id] || 0),
  }));
  return [...base, ...state.customGoals];
}

/** Build the view model one route renders from. */
function viewModel(monthId) {
  const month = monthById(monthId);
  return {
    state,
    month,
    prevMonth: prevMonthOf(month),
    household: HOUSEHOLD,
    todayIso: TODAY_ISO,
    todayDay: TODAY_DAY,
    filter: state.filter,
    editingCat: state.editingCat,
    transactions: transactionsOf(month.id),
    bills: billsOf(),
    goals: goalsOf(),
    budgets: state.budgets[month.id],
    budgetOf: (catId) => budgetOf(month.id, catId),
    actualOf: (catId) => actualOf(month.id, catId),
  };
}

// ------------------------------------------------------------------- router

const ROUTES = {
  "": renderOverview,
  budget: renderBudget,
  spending: renderSpending,
  bills: renderBills,
  goals: renderGoals,
  insights: renderInsights,
};

const TITLES = {
  "": "Hearth Ledger — Household Budget Planner",
  budget: "Budget — Hearth Ledger",
  spending: "Spending — Hearth Ledger",
  bills: "Bills — Hearth Ledger",
  goals: "Savings Goals — Hearth Ledger",
  insights: "Insights — Hearth Ledger",
};

/** Read the route from the hash: #/budget/2026-10, #/budget, or #/2026-10. */
function parseHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  if (parts[0] && MONTHS.some((m) => m.id === parts[0])) {
    return { route: "", monthId: parts[0] };
  }
  const route = ROUTES[parts[0]] ? parts[0] : "";
  const monthId = parts[1] && MONTHS.some((m) => m.id === parts[1])
    ? parts[1]
    : state.monthId;
  return { route, monthId };
}

/** Render the current route into the page and draw its charts. */
function render() {
  const { route, monthId } = parseHash();
  state.monthId = monthId;
  const v = viewModel(monthId);
  const view = document.getElementById("view");
  view.innerHTML = ROUTES[route](v);
  document.title = TITLES[route];
  document.querySelectorAll(".nav-link").forEach((a) => {
    const href = a.getAttribute("href") || "";
    a.classList.toggle("active", href === "#/" + route || (route === "" && href === "#/"));
  });
  drawCharts(v, route);
  window.scrollTo(0, 0);
}

/** Draw whatever charts the rendered route holds. */
function drawCharts(v, route) {
  if (route === "") {
    const canvas = document.getElementById("donut");
    if (canvas) {
      // Same slices as the overview's legend: every non-savings
      // category from the month's actuals, so the donut's centre total
      // matches the "Spent" stat exactly.
      const slices = CATEGORIES
        .filter((c) => c.group !== "savings" && (v.month.actual[c.id] || 0) > 0)
        .map((c) => ({ label: c.label, value: v.month.actual[c.id], color: c.color }))
        .sort((a, b) => b.value - a.value);
      const spent = slices.reduce((a, s) => a + s.value, 0);
      drawDonut(canvas, slices, "$" + Math.round(spent).toLocaleString("en-US"), "spent in " + v.month.short);
    }
  }
  if (route === "insights") {
    const canvas = document.getElementById("bars");
    if (canvas) {
      drawBars(canvas, HISTORY.map((h) => ({ label: h.label, spent: h.spent, saved: h.saved })));
    }
  }
  if (route === "goals") {
    document.querySelectorAll("canvas[data-ring]").forEach((canvas) => {
      const goal = v.goals.find((g) => g.id === canvas.dataset.ring);
      if (goal) drawRing(canvas, goal.saved / goal.target, goal.color);
    });
  }
}

// ------------------------------------------------------------------ actions

/** A unique id for a purchase the household adds. */
function newTxId() {
  return "u" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

/** Handle every click the views declare, by data-action. */
function onClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  if (action === "filter-cat") {
    state.filter.cat = el.dataset.cat;
    state.filter.q = "";
    saveState(state);
    render();
  }
  if (action === "clear-filter") {
    state.filter = { cat: "all", q: "" };
    saveState(state);
    render();
  }
  if (action === "delete-tx") {
    const id = el.dataset.id;
    state.removedTx.push(id);
    const monthId = state.monthId;
    state.addedTx[monthId] = (state.addedTx[monthId] || []).filter((t) => t.id !== id);
    saveState(state);
    render();
  }
  if (action === "mark-paid") {
    state.billPaid[el.dataset.bill] = TODAY_DAY;
    saveState(state);
    render();
  }
  if (action === "mark-unpaid") {
    delete state.billPaid[el.dataset.bill];
    saveState(state);
    render();
  }
  if (action === "goal-quick") {
    const goalId = el.dataset.goal;
    const amount = Number(el.dataset.amount) || 0;
    const custom = state.customGoals.find((g) => g.id === goalId);
    if (custom) custom.saved += amount;
    else state.goalExtra[goalId] = (state.goalExtra[goalId] || 0) + amount;
    saveState(state);
    render();
  }
  if (action === "edit-budget") {
    state.editingCat = el.dataset.cat;
    render();
  }
  if (action === "cancel-budget") {
    state.editingCat = null;
    render();
  }
  if (action === "reset-budgets") {
    const month = monthById(state.monthId);
    state.budgets[state.monthId] = { ...month.budget };
    state.editingCat = null;
    saveState(state);
    render();
  }
  if (action === "reset-data") {
    const fresh = seedState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
    saveState(state);
    render();
  }
}

/** Handle every form the views declare, by data-form. */
function onSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const kind = form.dataset.form;
  const data = new FormData(form);

  if (kind === "add-tx") {
    const amount = Number(data.get("amount"));
    const merchant = String(data.get("merchant") || "").trim();
    const date = String(data.get("date") || TODAY_ISO);
    const cat = String(data.get("cat") || "groceries");
    if (!merchant || !(amount > 0)) return;
    const monthId = date.slice(0, 7);
    if (!state.addedTx[monthId]) state.addedTx[monthId] = [];
    state.addedTx[monthId].push({ id: newTxId(), date, merchant, cat, amount });
    saveState(state);
    location.hash = "#/spending/" + monthId;
    render();
  }
  if (kind === "edit-budget") {
    const amount = Number(data.get("amount"));
    const cat = form.dataset.cat;
    if (amount >= 0 && cat) {
      state.budgets[state.monthId][cat] = amount;
      state.editingCat = null;
      saveState(state);
      render();
    }
  }
  if (kind === "goal-add") {
    const goalId = form.dataset.goal;
    const amount = Number(data.get("amount"));
    if (!(amount > 0)) return;
    const custom = state.customGoals.find((g) => g.id === goalId);
    if (custom) custom.saved += amount;
    else state.goalExtra[goalId] = (state.goalExtra[goalId] || 0) + amount;
    saveState(state);
    render();
  }
  if (kind === "add-goal") {
    const name = String(data.get("name") || "").trim();
    const target = Number(data.get("target"));
    const saved = Number(data.get("saved")) || 0;
    const note = String(data.get("note") || "").trim() || "A new goal for the household";
    if (!name || !(target > 0)) return;
    state.customGoals.push({
      id: "g" + Date.now().toString(36),
      name, note, target, saved,
      color: ["#2f5d3a", "#4a7fa5", "#c96f3f", "#d9a441", "#c65b7c"][state.customGoals.length % 5],
    });
    saveState(state);
    render();
  }
}

/** The search box filters as the household types. */
function onInput(event) {
  const input = event.target.closest("[data-input='search-q']");
  if (!input) return;
  state.filter.q = input.value;
  const card = input.closest(".card");
  const list = card.querySelector(".tx-list");
  if (!list) return;
  const v = viewModel(state.monthId);
  const shown = v.transactions.filter((t) => {
    if (state.filter.cat !== "all" && t.cat !== state.filter.cat) return false;
    if (state.filter.q && !t.merchant.toLowerCase().includes(state.filter.q.toLowerCase())) return false;
    return true;
  });
  const total = shown.reduce((a, t) => a + t.amount, 0);
  const head = card.querySelector(".section-head .section-note");
  if (head) head.textContent = shown.length + " shown · " + fmtMoney(total);
  list.innerHTML = shown.length
    ? shown.map((t) => txRow(t, t.added)).join("")
    : `<li class="empty">Nothing matches that filter. <button class="linklike" data-action="clear-filter">Clear the filter</button></li>`;
}

// --------------------------------------------------------------------- boot

document.getElementById("view").addEventListener("click", onClick);
document.getElementById("view").addEventListener("submit", onSubmit);
document.getElementById("view").addEventListener("input", onInput);
document.querySelector(".reset-link").addEventListener("click", (event) => {
  event.preventDefault();
  const fresh = seedState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  saveState(state);
  render();
});
window.addEventListener("hashchange", render);
window.addEventListener("resize", () => {
  const { route } = parseHash();
  drawCharts(viewModel(state.monthId), route);
});
render();
