// DealVerdict app: renders the deal grid, the search box, the category /
// store / discount filters, the sort control, and one detail page per deal
// on a hash route (#/deal/<id>). Everything runs from the static files in
// app/ — no network request is made by this script.

import { DEALS, VERDICT_LABEL, VERDICT_ORDER, discountOf, money, CHECKED_AT, CHECKED_NOTE } from "./deals.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("count-line");
const searchBox = document.getElementById("search");
const categoryChips = document.getElementById("category-chips");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");
const detailView = document.getElementById("detail-view");
const listView = document.getElementById("list-view");

const CATEGORIES = [...new Set(DEALS.map((d) => d.category))];
const STORES = [...new Set(DEALS.map((d) => d.store))];

const state = { query: "", category: "All", store: "All", minDiscount: 0, sort: "best" };

function verdictBadge(deal) {
  return `<span class="verdict verdict-${deal.verdict}">${VERDICT_LABEL[deal.verdict]}</span>`;
}

function dealCard(deal) {
  const off = discountOf(deal);
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="category">${deal.category}</span>
      <span class="store">${deal.store}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${deal.product}</a></h3>
    <div class="prices">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${off}%</span>
    </div>
    <p class="verdict-row">${verdictBadge(deal)}<span class="saving">Save ${money(deal.was - deal.price)}</span></p>
    <p class="note">${deal.note}</p>
    <p class="meta">Checked ${CHECKED_AT} · Source: ${deal.source}</p>
    <div class="card-actions">
      <a class="buy" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="details" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (q && !(d.product + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "best") {
    list = [...list].sort((a, b) => VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict] || discountOf(b) - discountOf(a));
  } else if (state.sort === "discount") {
    list = [...list].sort((a, b) => discountOf(b) - discountOf(a));
  } else if (state.sort === "saving") {
    list = [...list].sort((a, b) => b.was - b.price - (a.was - a.price));
  } else if (state.sort === "price-low") {
    list = [...list].sort((a, b) => a.price - b.price);
  }
  return list;
}

function renderList() {
  const list = applyFilters();
  grid.innerHTML = list.length ? list.map(dealCard).join("") : `<p class="empty">No deals match those filters. Clear the search or lower the discount filter.</p>`;
  const total = DEALS.length;
  countLine.textContent = list.length === total
    ? `Showing all ${total} deals — best first`
    : `Showing ${list.length} of ${total} deals`;
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    location.hash = "#/";
    return;
  }
  const off = discountOf(deal);
  const sameStore = DEALS.filter((d) => d.store === deal.store && d.id !== deal.id).slice(0, 3);
  detailView.innerHTML = `<p class="back"><a href="#/">← All deals</a></p>
  <article class="detail">
    <div class="card-top"><span class="category">${deal.category}</span><span class="store">${deal.store}</span></div>
    <h2>${deal.product}</h2>
    <div class="prices big"><span class="price">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="off">−${off}%</span></div>
    <p class="verdict-row">${verdictBadge(deal)}<span class="saving">You save ${money(deal.was - deal.price)}</span></p>
    <h3>Why this verdict</h3>
    <p>${deal.note}</p>
    <h3>Checked</h3>
    <p>Price read ${CHECKED_AT} in the deal source named below. ${CHECKED_NOTE}</p>
    <p class="meta">Source: ${deal.source}</p>
    <a class="buy big" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
    <h3>More at ${deal.store}</h3>
    <ul class="more">${sameStore.map((d) => `<li><a href="#/deal/${d.id}">${d.product}</a> — ${money(d.price)} <span class="was">${money(d.was)}</span> (−${discountOf(d)}%)</span></li>`).join("")}</ul>
  </article>`;
  listView.hidden = true;
  detailView.hidden = false;
  window.scrollTo(0, 0);
}

function showList() {
  detailView.hidden = true;
  listView.hidden = false;
  renderList();
}

function route() {
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) renderDetail(match[1]);
  else showList();
}

function buildChips() {
  const chips = ["All", ...CATEGORIES];
  categoryChips.innerHTML = chips.map((c) =>
    `<button type="button" class="chip${c === state.category ? " active" : ""}" data-category="${c}">${c}</button>`).join("");
  categoryChips.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      buildChips();
      renderList();
    });
  });
}

function buildStoreOptions() {
  storeSelect.innerHTML = ["All", ...STORES].map((s) => `<option value="${s}">${s === "All" ? "All stores" : s}</option>`).join("");
}

searchBox.addEventListener("input", () => { state.query = searchBox.value; renderList(); });
storeSelect.addEventListener("change", () => { state.store = storeSelect.value; renderList(); });
discountSelect.addEventListener("change", () => { state.minDiscount = Number(discountSelect.value); renderList(); });
sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; renderList(); });
window.addEventListener("hashchange", route);

buildChips();
buildStoreOptions();
route();
