// Hearth Ledger — views.
//
// Each route renders one page of the site as an HTML string. The views
// read the month, the transactions, the bills and the goals from the
// view model main.js hands them, and mark every control with a
// data-action main.js listens for. Nothing here writes to storage or
// to the page directly; main.js does that after a view returns.

import { CATEGORIES, GOALS, HISTORY, MONTHS } from "./data.js";
import {
  budgetUsedPct, categoryById, categoryMovers, fiftyThirtyTwenty,
  fmtMoney, fmtPct, fmtShortDate, fmtSigned, fmtWhole, monthDayToDay,
  monthIncome, monthLeftover, monthSpent, overUnder, savingsRate,
} from "./money.js";

/** Escape text a person typed (merchant names, goal names) for HTML. */
export function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** A thin bar showing `pct` (0-100) of a budget used, coloured by state. */
function meter(pct, tone) {
  const width = Math.max(0, Math.min(100, pct));
  return `<span class="meter"><span class="meter-fill ${tone}" style="width:${width}%"></span></span>`;
}

/** One headline figure: a label, a big number, and a small note. */
function statCard(label, big, note, tone) {
  return `<div class="stat ${tone || ""}">
    <div class="stat-label">${label}</div>
    <div class="stat-big">${big}</div>
    <div class="stat-note">${note}</div>
  </div>`;
}

/** The month switcher every page shows, with the three months as links. */
function monthSwitch(view, currentId) {
  const links = MONTHS.map((m) => {
    const href = view ? `#/${view}/${m.id}` : `#/${m.id}`;
    return `<a class="month-link${m.id === currentId ? " active" : ""}" href="${href}">${m.short}</a>`;
  }).join("");
  return `<div class="month-switch" role="group" aria-label="Choose a month">${links}</div>`;
}

/** A section heading with an optional right-hand note. */
function sectionHead(title, note) {
  return `<div class="section-head"><h2>${title}</h2>${note ? `<span class="section-note">${note}</span>` : ""}</div>`;
}

// ---------------------------------------------------------------- overview

/** The front page: the month at a glance, the donut, bills and goals. */
export function renderOverview(v) {
  const m = v.month;
  const income = monthIncome(m);
  const spent = monthDayToDay(m);
  const saved = m.actual.savings || 0;
  const left = monthLeftover(m);
  const rate = savingsRate(m);
  // The donut covers every dollar the household spent, savings aside.
  // Fixed costs (rent, utilities, subscriptions) never appear as card
  // transactions, so they come from the month's actuals — the chart's
  // total is then the same $5,055 the stat card shows. Built from
  // transactions alone it would leave out more than half the month.
  const slices = CATEGORIES
    .filter((c) => c.group !== "savings" && (m.actual[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: m.actual[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const topCats = slices.slice(0, 5);
  const openBills = v.bills.filter((b) => b.paidDay == null);
  const dueSoon = openBills
    .map((b) => ({ ...b, daysLeft: b.dueDay - v.todayDay }))
    .sort((a, b) => a.daysLeft - b.daysLeft);
  const recent = [...v.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const nextGoal = [...v.goals].sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];

  return `
  <section class="hero">
    <p class="eyebrow">${m.label} · ${v.household.name}</p>
    <h1>November, on track.</h1>
    <p class="lede">You brought in ${fmtWhole(income)}, spent ${fmtWhole(spent)} on the
    household, and put ${fmtWhole(saved)} aside. ${fmtWhole(left)} is still unspent
    with two days of the month left.</p>
    ${monthSwitch("", m.id)}
  </section>

  <section class="stats">
    ${statCard("Take-home pay", fmtWhole(income), "Maya " + fmtWhole(m.income.maya) + " · Alex " + fmtWhole(m.income.alex))}
    ${statCard("Spent", fmtWhole(spent), "Everything but savings", spent > 5200 ? "warn" : "")}
    ${statCard("Saved", fmtWhole(saved), fmtPct(rate) + " savings rate", "good")}
    ${statCard("Left to spend", fmtWhole(left), left >= 0 ? "On plan for the month" : "Over plan — see Budget", left >= 0 ? "good" : "warn")}
  </section>

  <div class="duo">
    <section class="card">
      ${sectionHead("Where the money went", "November spending, by category")}
      <canvas id="donut" class="donut" width="300" height="300" role="img"
        aria-label="Donut chart of November spending by category"></canvas>
      <ul class="legend">
        ${topCats.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<b>${fmtWhole(s.value)}</b></li>`).join("")}
      </ul>
      <p class="card-link"><a href="#/budget">See the full budget →</a></p>
    </section>

    <section class="card">
      ${sectionHead("Still to pay", openBills.length + " bills open · " + fmtWhole(openBills.reduce((a, b) => a + b.amount, 0)))}
      <ul class="bill-mini">
        ${dueSoon.map((b) => `<li>
          <span class="bill-mini-name">${esc(b.name)}<small>${esc(b.detail)}</small></span>
          <span class="bill-mini-when">${b.daysLeft === 0 ? "Due today" : b.daysLeft === 1 ? "Due tomorrow" : "Due in " + b.daysLeft + " days"}</span>
          <b>${fmtWhole(b.amount)}</b>
        </li>`).join("")}
      </ul>
      <p class="card-link"><a href="#/bills">All bills &amp; subscriptions →</a></p>
      <hr class="soft">
      ${sectionHead("Closest goal", "")}
      <div class="goal-mini">
        <div class="goal-mini-top"><b>${esc(nextGoal.name)}</b><span>${fmtWhole(nextGoal.saved)} of ${fmtWhole(nextGoal.target)}</span></div>
        ${meter((nextGoal.saved / nextGoal.target) * 100, "good")}
        <p class="card-link"><a href="#/goals">All savings goals →</a></p>
      </div>
    </section>
  </div>

  <section class="card">
    ${sectionHead("Recent spending", "Latest card transactions")}
    <ul class="tx-list">
      ${recent.map((t) => txRow(t)).join("")}
    </ul>
    <p class="card-link"><a href="#/spending">All transactions →</a></p>
  </section>`;
}

/** One transaction row: date, merchant, category chip, amount. */
export function txRow(t, deletable) {
  const cat = categoryById(t.cat);
  return `<li class="tx-row">
    <span class="tx-date">${fmtShortDate(t.date)}</span>
    <span class="tx-merchant">${esc(t.merchant)}</span>
    <span class="tx-cat"><span class="dot" style="background:${cat.color}"></span>${esc(cat.label)}</span>
    <b class="tx-amount">${fmtMoney(t.amount)}</b>
    ${deletable ? `<button class="icon-btn" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${esc(t.merchant)}">×</button>` : ""}
  </li>`;
}

// ------------------------------------------------------------------ budget

/** The budget planner: 50/30/20, then every category against its plan. */
export function renderBudget(v) {
  const m = v.month;
  const split = fiftyThirtyTwenty(m);
  const rows = CATEGORIES.map((cat) => {
    const budget = v.budgetOf(cat.id);
    const actual = v.actualOf(cat.id);
    const diff = overUnder(m, cat.id);
    const pct = budgetUsedPct(m, cat.id);
    const tone = cat.id === "savings" ? "good" : pct > 100 ? "over" : pct > 85 ? "warm" : "";
    const editing = v.editingCat === cat.id;
    const note = cat.id === "savings"
      ? "Set aside on payday"
      : diff > 0
        ? fmtSigned(diff) + " over plan"
        : diff < 0
          ? fmtMoney(-diff) + " under plan"
          : "Exactly on plan";
    return `<li class="budget-row ${tone}">
      <span class="dot" style="background:${cat.color}"></span>
      <span class="budget-name">${esc(cat.label)}<small>${cat.group === "needs" ? "Need" : cat.group === "wants" ? "Want" : "Savings"}</small></span>
      ${editing ? `
        <form class="budget-edit" data-form="edit-budget" data-cat="${cat.id}">
          <label>$ <input type="number" name="amount" min="0" step="1" value="${budget}" required></label>
          <button class="btn small" type="submit">Save</button>
          <button class="btn small ghost" type="button" data-action="cancel-budget">Cancel</button>
        </form>` : `
        <span class="budget-figures"><b>${fmtWhole(actual)}</b> of ${fmtWhole(budget)}</span>
        ${meter(pct, tone === "over" ? "over" : tone === "warm" ? "warm" : "good")}
        <span class="budget-note">${note}</span>
        <button class="btn small ghost" data-action="edit-budget" data-cat="${cat.id}">Edit</button>`}
    </li>`;
  }).join("");

  const income = monthIncome(m);
  return `
  <section class="hero slim">
    <p class="eyebrow">${m.label} · Budget planner</p>
    <h1>Every dollar has a job.</h1>
    <p class="lede">Plan ${fmtWhole(income)} of take-home pay across the household's
    categories, then watch the month land against the plan. Tap Edit on any
    row to change its budget.</p>
    ${monthSwitch("budget", m.id)}
  </section>

  <section class="card">
    ${sectionHead("The 50/30/20 check", "Needs · wants · savings, as a share of pay")}
    <div class="split">
      <div class="split-bar" role="img" aria-label="Needs ${fmtPct(split.needs)}, wants ${fmtPct(split.wants)}, savings ${fmtPct(split.savings)}">
        <span style="width:${split.needs}%;background:#2f5d3a"></span>
        <span style="width:${split.wants}%;background:#d9a441"></span>
        <span style="width:${split.savings}%;background:#c96f3f"></span>
      </div>
      <ul class="split-legend">
        <li><span class="dot" style="background:#2f5d3a"></span>Needs <b>${fmtPct(split.needs)}</b> · ${fmtWhole(split.needsDollars)} <small>(rule of thumb: 50%)</small></li>
        <li><span class="dot" style="background:#d9a441"></span>Wants <b>${fmtPct(split.wants)}</b> · ${fmtWhole(split.wantsDollars)} <small>(rule of thumb: 30%)</small></li>
        <li><span class="dot" style="background:#c96f3f"></span>Savings <b>${fmtPct(split.savings)}</b> · ${fmtWhole(split.savingsDollars)} <small>(rule of thumb: 20%)</small></li>
      </ul>
      <p class="tip">You are saving ${fmtPct(split.savings)} of your pay — well ahead of the
      20% the rule suggests. Needs sit at ${fmtPct(split.needs)}, under the 50% line,
      which is what makes room for it.</p>
    </div>
  </section>

  <section class="card">
    ${sectionHead("Categories", "Budget vs. actual · " + m.label)}
    <ul class="budget-list">${rows}</ul>
    <div class="budget-foot">
      <span>Planned <b>${fmtWhole(Object.values(v.budgets).reduce((a, b) => a + b, 0))}</b></span>
      <span>Spent &amp; saved <b>${fmtWhole(monthSpent(m))}</b></span>
      <span>Left over <b>${fmtWhole(monthLeftover(m))}</b></span>
      <button class="btn ghost" data-action="reset-budgets">Reset budgets</button>
    </div>
  </section>`;
}

// --------------------------------------------------------------- spending

/** The transactions page: filters, an add form, and the full list. */
export function renderSpending(v) {
  const m = v.month;
  const filter = v.filter;
  const chips = [{ id: "all", label: "All" }, ...CATEGORIES.filter((c) => c.group !== "savings")]
    .map((c) => `<button class="chip${filter.cat === c.id ? " active" : ""}" data-action="filter-cat" data-cat="${c.id}">${esc(c.label)}</button>`)
    .join("");
  const shown = v.transactions.filter((t) => {
    if (filter.cat !== "all" && t.cat !== filter.cat) return false;
    if (filter.q && !t.merchant.toLowerCase().includes(filter.q.toLowerCase())) return false;
    return true;
  });
  const shownTotal = shown.reduce((a, t) => a + t.amount, 0);
  const monthCardTotal = v.transactions.reduce((a, t) => a + t.amount, 0);

  return `
  <section class="hero slim">
    <p class="eyebrow">${m.label} · Spending</p>
    <h1>Every card swipe, in one list.</h1>
    <p class="lede">${v.transactions.length} transactions this month, adding up to
    ${fmtWhole(monthCardTotal)} of card spending. Filter by category or search a shop, and add a purchase the
    moment it happens.</p>
    ${monthSwitch("spending", m.id)}
  </section>

  <section class="card">
    ${sectionHead("Add a purchase", "It lands in this month's totals at once")}
    <form class="add-form" data-form="add-tx">
      <label>Date <input type="date" name="date" value="${v.todayIso}" required></label>
      <label>Where <input type="text" name="merchant" placeholder="e.g. Green Market" maxlength="60" required></label>
      <label>Category
        <select name="cat">
          ${CATEGORIES.filter((c) => c.group !== "savings").map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}
        </select>
      </label>
      <label>Amount <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add purchase</button>
    </form>
  </section>

  <section class="card">
    ${sectionHead("Transactions", shown.length + " shown · " + fmtWhole(shownTotal))}
    <div class="chips">${chips}</div>
    <label class="search">Search
      <input type="search" name="q" placeholder="Search a shop…" value="${esc(filter.q)}" data-input="search-q">
    </label>
    <ul class="tx-list">
      ${shown.length ? shown.map((t) => txRow(t, t.added)).join("") : `<li class="empty">Nothing matches that filter. <button class="linklike" data-action="clear-filter">Clear the filter</button></li>`}
    </ul>
  </section>`;
}

// -------------------------------------------------------------------- bills

/** The bills page: what is open, what is paid, and the monthly total. */
export function renderBills(v) {
  const open = v.bills.filter((b) => b.paidDay == null);
  const paid = v.bills.filter((b) => b.paidDay != null);
  const openTotal = open.reduce((a, b) => a + b.amount, 0);
  const paidTotal = paid.reduce((a, b) => a + b.amount, 0);
  const allTotal = openTotal + paidTotal;

  const billRow = (b, isOpen) => {
    const dueLabel = b.paidDay != null
      ? "Paid on the " + b.paidDay + "th"
      : b.dueDay === v.todayDay
        ? "Due today"
        : b.dueDay < v.todayDay
          ? "Due on the " + b.dueDay + "th — " + (v.todayDay - b.dueDay) + " days ago"
          : "Due on the " + b.dueDay + "th";
    return `<li class="bill-row ${isOpen ? "open" : "paid"}">
      <span class="bill-name">${esc(b.name)}<small>${esc(b.detail)}${b.auto ? " · Auto-pay" : ""}</small></span>
      <span class="bill-due">${dueLabel}</span>
      <b class="bill-amount">${fmtWhole(b.amount)}</b>
      ${isOpen
        ? `<button class="btn small" data-action="mark-paid" data-bill="${esc(b.name)}">Mark paid</button>`
        : `<button class="btn small ghost" data-action="mark-unpaid" data-bill="${esc(b.name)}">Undo</button>`}
    </li>`;
  };

  return `
  <section class="hero slim">
    <p class="eyebrow">${v.month.label} · Bills &amp; subscriptions</p>
    <h1>Nothing slips past.</h1>
    <p class="lede">${fmtWhole(allTotal)} leaves the account on bills this month.
    ${fmtWhole(paidTotal)} is already paid; ${fmtWhole(openTotal)} is still open.
    Mark a bill paid and it moves down the list.</p>
  </section>

  <section class="stats three">
    ${statCard("Bills this month", fmtWhole(allTotal), v.bills.length + " recurring bills")}
    ${statCard("Already paid", fmtWhole(paidTotal), paid.length + " of " + v.bills.length + " bills", "good")}
    ${statCard("Still to pay", fmtWhole(openTotal), open.length ? open.length + " bills open" : "All caught up", open.length ? "warn" : "good")}
  </section>

  <section class="card">
    ${sectionHead("Still to pay", open.length + " open")}
    ${open.length ? `<ul class="bill-list">${open.map((b) => billRow(b, true)).join("")}</ul>`
      : `<p class="empty">All caught up — every bill this month is paid. Nice work.</p>`}
  </section>

  <section class="card">
    ${sectionHead("Paid", paid.length + " paid")}
    <ul class="bill-list">${paid.map((b) => billRow(b, false)).join("")}</ul>
    <p class="tip">Auto-pay covers the mortgage, gym, streaming, internet and mobile,
    so those land on their own. Electric, water and insurance are paid by hand —
    the two still open are due on the 28th and the 30th.</p>
  </section>`;
}

// -------------------------------------------------------------------- goals

/** The savings goals page: progress rings, quick adds, and a new goal. */
export function renderGoals(v) {
  const totalSaved = v.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = v.goals.reduce((a, g) => a + g.target, 0);

  const cards = v.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    const left = Math.max(0, g.target - g.saved);
    return `<article class="goal-card">
      <canvas class="ring" data-ring="${g.id}" width="84" height="84" role="img"
        aria-label="${esc(g.name)} is ${Math.round(pct)} percent funded"></canvas>
      <div class="goal-body">
        <h3>${esc(g.name)}</h3>
        <p class="goal-note">${esc(g.note)}</p>
        <div class="goal-figures"><b>${fmtWhole(g.saved)}</b> of ${fmtWhole(g.target)} · <span>${fmtWhole(left)} to go</span></div>
        ${meter(pct, "good")}
        <form class="goal-add" data-form="goal-add" data-goal="${g.id}">
          <button class="btn small ghost" type="button" data-action="goal-quick" data-goal="${g.id}" data-amount="50">+ $50</button>
          <button class="btn small ghost" type="button" data-action="goal-quick" data-goal="${g.id}" data-amount="100">+ $100</button>
          <label>$ <input type="number" name="amount" min="1" step="1" placeholder="Other amount"></label>
          <button class="btn small" type="submit">Add</button>
        </form>
      </div>
    </article>`;
  }).join("");

  return `
  <section class="hero slim">
    <p class="eyebrow">Savings goals</p>
    <h1>Saving toward something real.</h1>
    <p class="lede">${fmtWhole(totalSaved)} set aside across ${v.goals.length} goals, out of
    ${fmtWhole(totalTarget)} planned. The emergency fund is the priority — it is
    ${fmtPct((v.goals[0].saved / v.goals[0].target) * 100)} funded.</p>
  </section>

  <section class="stats three">
    ${statCard("Saved so far", fmtWhole(totalSaved), "Across all goals", "good")}
    ${statCard("Still to save", fmtWhole(totalTarget - totalSaved), "To reach every target")}
    ${statCard("Monthly to goals", fmtWhole(v.month.actual.savings || 0), "Set aside on payday", "good")}
  </section>

  <section class="goal-grid">${cards}</section>

  <section class="card">
    ${sectionHead("Start a new goal", "A name, a target, and it joins the list")}
    <form class="add-form" data-form="add-goal">
      <label>Goal <input type="text" name="name" placeholder="e.g. New bikes for the kids" maxlength="60" required></label>
      <label>Why <input type="text" name="note" placeholder="A sentence about it" maxlength="120"></label>
      <label>Target <input type="number" name="target" min="1" step="1" placeholder="0" required></label>
      <label>Already saved <input type="number" name="saved" min="0" step="1" value="0"></label>
      <button class="btn" type="submit">Add goal</button>
    </form>
  </section>`;
}

// ----------------------------------------------------------------- insights

/** The insights page: trend chart, movers, and tips from the numbers. */
export function renderInsights(v) {
  const m = v.month;
  const prev = v.prevMonth;
  const movers = prev ? categoryMovers(prev, m) : [];
  const risers = movers.filter((r) => r.change > 0).slice(0, 3);
  const fallers = movers.filter((r) => r.change < 0).slice(0, 3);
  const split = fiftyThirtyTwenty(m);
  const rate = savingsRate(m);
  const groups = HISTORY.map((h) => ({ label: h.label, spent: h.spent, saved: h.saved }));
  const avgSpent = HISTORY.reduce((a, h) => a + h.spent, 0) / HISTORY.length;
  const avgSaved = HISTORY.reduce((a, h) => a + h.saved, 0) / HISTORY.length;

  const tip = (title, body) => `<li class="tip-card"><b>${title}</b><p>${body}</p></li>`;

  return `
  <section class="hero slim">
    <p class="eyebrow">${m.label} · Insights</p>
    <h1>What the numbers are saying.</h1>
    <p class="lede">Nine months of household money, read back to you. Spending has
    averaged ${fmtWhole(avgSpent)} a month while savings averaged
    ${fmtWhole(avgSaved)} — this month beat both averages.</p>
  </section>

  <section class="card">
    ${sectionHead("Nine months of money", "Orange is spending, green is savings")}
    <canvas id="bars" class="bars" width="640" height="300" role="img"
      aria-label="Bar chart of monthly spending and savings, March to November"></canvas>
    <div class="chart-legend">
      <span><span class="dot" style="background:#c96f3f"></span>Spent (before savings)</span>
      <span><span class="dot" style="background:#2f5d3a"></span>Saved</span>
    </div>
  </section>

  <div class="duo">
    <section class="card">
      ${sectionHead("Up the most", "vs. " + (prev ? prev.label : "—"))}
      <ul class="mover-list">
        ${risers.map((r) => `<li><span class="dot" style="background:${r.cat.color}"></span>${esc(r.cat.label)}<b class="up">${fmtSigned(r.change)}</b><span>${fmtSigned(r.changePct)}%</span></li>`).join("")}
      </ul>
    </section>
    <section class="card">
      ${sectionHead("Down the most", "vs. " + (prev ? prev.label : "—"))}
      <ul class="mover-list">
        ${fallers.map((r) => `<li><span class="dot" style="background:${r.cat.color}"></span>${esc(r.cat.label)}<b class="down">${fmtSigned(r.change)}</b><span>${fmtSigned(r.changePct)}%</span></li>`).join("")}
      </ul>
    </section>
  </div>

  <section class="card">
    ${sectionHead("Three things worth knowing", "Read off this month's numbers")}
    <ul class="tips">
      ${tip("Groceries ran over three months running",
        "Groceries came in at " + fmtWhole(m.actual.groceries) + " against a " + fmtWhole(m.budget.groceries) +
        " plan — " + fmtMoney(overUnder(m, "groceries")) + " over. The Costco runs are the swing: " +
        "two of them this month. Raising the grocery budget to " + fmtWhole(m.actual.groceries) +
        " would stop the red and keep the plan honest.")}
      ${tip("The savings rate is doing the heavy lifting",
        "At " + fmtPct(rate) + ", you are putting away more than a third of your pay. " +
        "Needs take " + fmtPct(split.needs) + " and wants " + fmtPct(split.wants) +
        " — the 50/30/20 rule would call for 50/30/20, and you are at " +
        fmtPct(split.needs) + "/" + fmtPct(split.wants) + "/" + fmtPct(split.savings) + ".")}
      ${tip("Dining out is the leak to watch",
        "Dining out is up " + fmtSigned(movers.find((r) => r.cat.id === "dining")?.changePct || 0) +
        "% on last month, the biggest rise of any category. One fewer takeaway night a week " +
        "would cover the grocery overrun twice over.")}
    </ul>
  </section>`;
}
